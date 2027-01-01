import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/app/api/middleware'
import { dayStart, dayEnd } from '@/lib/accounts'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { error, user } = requireAuth(req)
  if (error) return error

  try {
    const sp = new URL(req.url).searchParams
    const from = sp.get('from')
    const to = sp.get('to')

    const where: any = {
      tenantId: user!.tenantId,
      nextFeePromiseDate: { not: null },
    }

    if (from || to) {
      where.nextFeePromiseDate = {}
      if (from) where.nextFeePromiseDate.gte = dayStart(from)
      if (to) where.nextFeePromiseDate.lte = dayEnd(to)
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        course: { select: { name: true } },
        batch: { select: { name: true } },
      },
      orderBy: { nextFeePromiseDate: 'asc' },
    })

    const data = students
      .map(s => {
        const remainingFee = Math.max(0, (s.totalFee || 0) - (s.paidFee || 0))
        return {
          id: s.id,
          fullName: s.fullName,
          scholarNo: s.scholarNo,
          studentId: s.studentId,
          fatherName: s.fatherName,
          phone: s.phone,
          parentPhone: s.parentPhone,
          courseName: s.course?.name || '',
          batchName: s.batch?.name || '',
          totalFee: s.totalFee || 0,
          paidFee: s.paidFee || 0,
          remainingFee,
          nextFeePromiseDate: s.nextFeePromiseDate,
        }
      })
      .filter(s => s.remainingFee > 0)

    const totalExpectedAmount = data.reduce((sum, s) => sum + s.remainingFee, 0)

    return NextResponse.json({
      success: true,
      data,
      summary: {
        totalParents: data.length,
        totalExpectedAmount,
      },
    })
  } catch (err) {
    console.error('Fetch due fee list error:', err)
    return NextResponse.json({ error: 'Failed to fetch due fee list' }, { status: 500 })
  }
}
