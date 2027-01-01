import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signAccessToken, signRefreshToken } from '@/lib/auth'

const ADMIN_ONLY_ROLES = ['ADMIN_OPERATION', 'ADMIN_LIBRARY', 'ADMIN_SPORTS', 'ADMIN_TRANSPORT', 'COACHING_ADMIN']

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { name, email, password, phone, inviteToken } = body

        // STRICT INVITE-ONLY SECURITY:
        // Only recorded Parents, Students, Teachers, and Drivers with a valid 15-minute single-use invite link can sign up.
        if (!inviteToken || typeof inviteToken !== 'string') {
            return NextResponse.json(
                { error: 'Registration is invite-only. Please use the 15-minute invite link sent by your school administration.' },
                { status: 403 }
            )
        }

        const invite = await prisma.inviteToken.findUnique({
            where: { token: inviteToken.trim() },
            include: { tenant: true },
        })

        if (!invite) {
            return NextResponse.json({ error: 'Invalid invite link. Please request a fresh invite from your school.' }, { status: 403 })
        }

        if (invite.used) {
            return NextResponse.json({ error: 'This invite link has already been used. Please request a new invite if needed.' }, { status: 403 })
        }

        if (new Date(invite.expiresAt) <= new Date()) {
            return NextResponse.json({ error: 'This invite link has expired (15-minute validity). Please ask your school admin for a new invite link.' }, { status: 403 })
        }

        const school = invite.tenant
        if (!school || !school.isActive) {
            return NextResponse.json({ error: 'This school account is currently inactive. Please contact administration.' }, { status: 403 })
        }

        const userRole = invite.role
        if (ADMIN_ONLY_ROLES.includes(userRole)) {
            return NextResponse.json({ error: 'Admin accounts are created by the Super Admin.' }, { status: 403 })
        }

        const resolvedName = (invite.targetName || name || '').trim()
        const rawIdentifier = (email || invite.targetEmail || phone || invite.targetPhone || '').trim()
        if (!resolvedName || !rawIdentifier || !password) {
            return NextResponse.json({ error: 'Name, email/phone, and password are required' }, { status: 400 })
        }

        if (String(password).length < 6) {
            return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
        }

        const isRealEmail = rawIdentifier.includes('@') && !rawIdentifier.includes('@udba.local')
        const resolvedEmail = isRealEmail ? rawIdentifier.toLowerCase() : `${phone || invite.targetPhone || rawIdentifier}@udba.local`
        const resolvedPhone = phone || invite.targetPhone || (isRealEmail ? undefined : rawIdentifier)

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: resolvedEmail },
                    ...(resolvedPhone ? [{ phone: resolvedPhone }] : []),
                ]
            }
        })
        if (existingUser) {
            return NextResponse.json({ error: 'An account with this email/phone already exists. Please login instead.' }, { status: 409 })
        }

        const hashedPassword = await hashPassword(password)
        const resolvedTenantId = school.id

        const result = await prisma.$transaction(async (tx) => {
            // Re-verify inside transaction to prevent race condition double-use
            const freshInvite = await tx.inviteToken.findUnique({ where: { id: invite.id } })
            if (!freshInvite || freshInvite.used || new Date(freshInvite.expiresAt) <= new Date()) {
                throw new Error('INVITE_INVALID')
            }

            const user = await tx.user.create({
                data: {
                    tenantId: resolvedTenantId,
                    email: resolvedEmail,
                    phone: resolvedPhone || null,
                    password: hashedPassword,
                    plainPassword: password,
                    name: resolvedName,
                    role: userRole as any,
                    isActive: true,
                }
            })

            let studentId: string | null = null
            let parentProfile: any = null
            let teacherProfile: any = null

            if (userRole === 'STUDENT') {
                if (invite.studentId) {
                    await tx.student.update({
                        where: { id: invite.studentId },
                        data: { userId: user.id },
                    })
                    studentId = invite.studentId
                } else {
                    const existingStudent = await tx.student.findFirst({
                        where: {
                            tenantId: resolvedTenantId,
                            OR: [
                                { email: resolvedEmail },
                                ...(resolvedPhone ? [{ phone: resolvedPhone }] : []),
                            ]
                        }
                    })
                    if (existingStudent) {
                        await tx.student.update({ where: { id: existingStudent.id }, data: { userId: user.id } })
                        studentId = existingStudent.id
                    }
                }
            } else if (userRole === 'PARENT') {
                // Auto-link the invited student (and any siblings in their siblingGroupId)
                const connectIds: string[] = []
                if (invite.studentId) {
                    connectIds.push(invite.studentId)
                    const invitedStudent = await tx.student.findUnique({
                        where: { id: invite.studentId },
                        select: { siblingGroupId: true },
                    })
                    if (invitedStudent?.siblingGroupId) {
                        const siblings = await tx.student.findMany({
                            where: { tenantId: resolvedTenantId, siblingGroupId: invitedStudent.siblingGroupId },
                            select: { id: true },
                        })
                        siblings.forEach(s => {
                            if (!connectIds.includes(s.id)) connectIds.push(s.id)
                        })
                    }
                }

                parentProfile = await tx.parentProfile.create({
                    data: {
                        tenantId: resolvedTenantId,
                        userId: user.id,
                        name: resolvedName,
                        phone: resolvedPhone || null,
                        ...(connectIds.length > 0
                            ? { children: { connect: connectIds.map(id => ({ id })) } }
                            : {}),
                    }
                })
            } else if (userRole === 'TEACHER') {
                if (invite.teacherId) {
                    teacherProfile = await tx.teacher.update({
                        where: { id: invite.teacherId },
                        data: { userId: user.id },
                    })
                } else {
                    teacherProfile = await tx.teacher.create({
                        data: {
                            tenantId: resolvedTenantId,
                            userId: user.id,
                            name: resolvedName,
                            email: resolvedEmail,
                            phone: resolvedPhone || '',
                        }
                    })
                }
            } else if (userRole === 'DRIVER') {
                await tx.driverProfile.create({
                    data: {
                        tenantId: resolvedTenantId,
                        userId: user.id,
                        phone: resolvedPhone || null,
                        isActive: true,
                    }
                })
            }

            // Mark invite token as used immediately
            await tx.inviteToken.update({
                where: { id: invite.id },
                data: { used: true, usedAt: new Date() },
            })

            return { tenant: school, user, studentId, teacherProfile, parentProfile }
        })

        const payload = { userId: result.user.id, tenantId: resolvedTenantId, role: userRole, email: resolvedEmail }
        const accessToken = signAccessToken(payload)
        const refreshToken = signRefreshToken(payload)

        return NextResponse.json({
            success: true,
            message: 'Registration successful',
            accessToken,
            refreshToken,
            user: {
                id: result.user.id,
                name: resolvedName,
                email: resolvedEmail,
                role: userRole,
                tenantId: resolvedTenantId,
                studentId: result.studentId || null,
                teacherProfile: result.teacherProfile || null,
                parentProfile: result.parentProfile || null,
            },
            tenant: {
                id: school.id,
                name: school.name,
                themeColor: school.themeColor,
                schoolCode: school.schoolCode,
                registrationCode: school.registrationCode,
                diseCode: school.diseCode,
            },
        }, { status: 201 })
    } catch (error: any) {
        if (error?.message === 'INVITE_INVALID') {
            return NextResponse.json({ error: 'Invite link is invalid or expired.' }, { status: 403 })
        }
        console.error('Register error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
