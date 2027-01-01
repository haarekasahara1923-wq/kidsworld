import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { requireWriteAccess } from '@/app/api/middleware'

export const dynamic = 'force-dynamic'

const ALLOWED_INVITE_ROLES = ['PARENT', 'STUDENT', 'TEACHER', 'DRIVER'] as const

/**
 * GET /api/invites?token=...
 * Public endpoint used by /register?invite=... to validate & preview a 15-minute invite.
 */
export async function GET(req: NextRequest) {
  try {
    const token = new URL(req.url).searchParams.get('token')?.trim()
    if (!token) {
      return NextResponse.json({ valid: false, error: 'Invite token is required.' }, { status: 400 })
    }

    const invite = await prisma.inviteToken.findUnique({
      where: { token },
      include: {
        tenant: {
          select: {
            id: true,
            name: true,
            logo: true,
            schoolCode: true,
            themeColor: true,
            isActive: true,
          },
        },
      },
    })

    if (!invite) {
      return NextResponse.json({ valid: false, error: 'Invalid invite link. Please request a new invite from your school.' }, { status: 404 })
    }

    if (invite.used) {
      return NextResponse.json({ valid: false, error: 'This invite link has already been used. Each link is valid for one-time signup only.' }, { status: 410 })
    }

    if (new Date(invite.expiresAt) <= new Date()) {
      return NextResponse.json({ valid: false, error: 'This invite link has expired (15-minute limit). Please ask the school admin to send a fresh invite link.' }, { status: 410 })
    }

    if (!invite.tenant?.isActive) {
      return NextResponse.json({ valid: false, error: 'School account is inactive.' }, { status: 403 })
    }

    return NextResponse.json({
      valid: true,
      invite: {
        role: invite.role,
        targetName: invite.targetName,
        targetPhone: invite.targetPhone,
        targetEmail: invite.targetEmail,
        expiresAt: invite.expiresAt,
        tenant: invite.tenant,
      },
    })
  } catch (err) {
    console.error('Validate invite error:', err)
    return NextResponse.json({ valid: false, error: 'Failed to validate invite link' }, { status: 500 })
  }
}

/**
 * POST /api/invites
 * Admin / Super Admin generates a 15-minute single-use invite link for a recorded Parent, Student, Teacher, or Driver.
 */
export async function POST(req: NextRequest) {
  const { error, user } = requireWriteAccess(req)
  if (error) return error

  try {
    const body = await req.json()
    const { role, targetName, targetPhone, targetEmail, studentId, teacherId } = body

    if (!role || !ALLOWED_INVITE_ROLES.includes(role)) {
      return NextResponse.json({ error: 'Valid role (PARENT, STUDENT, TEACHER, DRIVER) is required' }, { status: 400 })
    }

    if (!targetName || !String(targetName).trim()) {
      return NextResponse.json({ error: 'Recipient name is required' }, { status: 400 })
    }

    const token = crypto.randomBytes(16).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes validity

    const invite = await prisma.inviteToken.create({
      data: {
        tenantId: user!.tenantId,
        token,
        role,
        targetName: String(targetName).trim(),
        targetPhone: targetPhone ? String(targetPhone).trim() : null,
        targetEmail: targetEmail ? String(targetEmail).trim().toLowerCase() : null,
        studentId: studentId || null,
        teacherId: teacherId || null,
        expiresAt,
        createdBy: user!.userId,
      },
    })

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      req.headers.get('origin') ||
      ''
    const inviteUrl = `${appUrl}/register?invite=${token}`

    const tenant = await prisma.tenant.findUnique({
      where: { id: user!.tenantId },
      select: { name: true, phone: true },
    })

    const schoolWhatsApp = process.env.NEXT_PUBLIC_SCHOOL_WHATSAPP || tenant?.phone || ''

    return NextResponse.json(
      {
        success: true,
        invite,
        inviteUrl,
        expiresAt: invite.expiresAt,
        schoolName: tenant?.name || 'Kids World School',
        schoolWhatsApp,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('Create invite error:', err)
    return NextResponse.json({ error: 'Failed to generate invite link' }, { status: 500 })
  }
}
