'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { formatCurrency } from '@/lib/utils'
import { formatDateDDMMYYYY } from '@/lib/dateFormat'
import { generateAndPrintPDF } from '@/lib/reportExport'

interface DueStudent {
  id: string
  fullName: string
  scholarNo?: string
  studentId?: string
  fatherName?: string
  phone?: string
  parentPhone?: string
  courseName: string
  batchName: string
  totalFee: number
  paidFee: number
  remainingFee: number
  nextFeePromiseDate: string
}

export default function DueFeeListPage() {
  const { token, tenant } = useAuth()
  const todayIso = new Date().toLocaleDateString('en-CA')

  const [fromDate, setFromDate] = useState(todayIso)
  const [toDate, setToDate] = useState(todayIso)
  const [list, setList] = useState<DueStudent[]>([])
  const [summary, setSummary] = useState({ totalParents: 0, totalExpectedAmount: 0 })
  const [loading, setLoading] = useState(true)

  const fetchDueList = useCallback(async (from: string, to: string) => {
    if (!token) return
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      const res = await fetch(`/api/fees/due-list?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const d = await res.json()
      if (d.success) {
        setList(d.data || [])
        setSummary(d.summary || { totalParents: 0, totalExpectedAmount: 0 })
      }
    } catch {
      setList([])
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchDueList(fromDate, toDate)
  }, [fetchDueList, fromDate, toDate])

  const setPreset = (preset: 'today' | 'tomorrow' | 'week' | 'all') => {
    const now = new Date()
    if (preset === 'today') {
      const t = now.toLocaleDateString('en-CA')
      setFromDate(t)
      setToDate(t)
    } else if (preset === 'tomorrow') {
      const tm = new Date(now)
      tm.setDate(tm.getDate() + 1)
      const t = tm.toLocaleDateString('en-CA')
      setFromDate(t)
      setToDate(t)
    } else if (preset === 'week') {
      const end = new Date(now)
      end.setDate(end.getDate() + 7)
      setFromDate(now.toLocaleDateString('en-CA'))
      setToDate(end.toLocaleDateString('en-CA'))
    } else {
      setFromDate('')
      setToDate('')
    }
  }

  const handleDownloadPDF = () => {
    const dateLabel =
      fromDate && toDate
        ? fromDate === toDate
          ? formatDateDDMMYYYY(fromDate)
          : `${formatDateDDMMYYYY(fromDate)} to ${formatDateDDMMYYYY(toDate)}`
        : 'All Promised Dates'

    generateAndPrintPDF({
      title: 'Due Fee Promise-to-Pay List',
      subtitle: `Scheduled Fee Collection Report — ${dateLabel}`,
      schoolName: tenant?.name || 'Kids World School',
      schoolAddress: tenant?.address || '',
      registrationCode: tenant?.registrationCode,
      diseCode: tenant?.diseCode,
      stats: [
        { label: 'Date / Period', value: dateLabel, color: '#6366f1' },
        { label: 'Parents Promised', value: summary.totalParents, color: '#f59e0b' },
        { label: 'Total Expected Amount', value: formatCurrency(summary.totalExpectedAmount), color: '#10b981' },
      ],
      tables: [
        {
          title: 'Students & Parents Promised Fee Deposit List',
          headers: ['Sr#', 'Scholar No.', 'Student Name', "Father's Name", 'Class', 'Phone', 'Promised Date', 'Remaining Due (₹)'],
          rows: list.map((s, idx) => [
            idx + 1,
            s.scholarNo || s.studentId || '—',
            s.fullName,
            s.fatherName || '—',
            `${s.courseName}${s.batchName ? ` (${s.batchName})` : ''}`,
            s.parentPhone || s.phone || '—',
            formatDateDDMMYYYY(s.nextFeePromiseDate),
            formatCurrency(s.remainingFee),
          ]),
        },
      ],
      notes: `Total Expected Fee Collection for ${dateLabel}: ${formatCurrency(summary.totalExpectedAmount)} across ${summary.totalParents} student(s).`,
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 55%, #6366f1 100%)',
          borderRadius: '20px',
          padding: '22px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: '0 12px 32px rgba(245, 158, 11, 0.25)',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '900', color: 'white', margin: 0 }}>
            📅 Due Fee Promise-to-Pay List
          </h1>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.88)', marginTop: '4px' }}>
            Calendar se date select karke dekhein kis-kis parent ne fee jama karne ka promise kiya hai aur kitna total amount aana hai
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link href="/dashboard/fees" className="btn btn-secondary" style={{ background: 'rgba(0,0,0,0.28)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
            ← Back to Fee Management
          </Link>
          <button
            onClick={handleDownloadPDF}
            disabled={loading || list.length === 0}
            className="btn btn-emerald"
            style={{ opacity: loading || list.length === 0 ? 0.6 : 1 }}
          >
            📥 Download Date-wise PDF
          </button>
        </div>
      </div>

      {/* Calendar Filter Bar */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label className="label">From Date (Calendar)</label>
            <input
              type="date"
              className="input"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={{ colorScheme: 'dark', minWidth: '160px' }}
            />
          </div>
          <div>
            <label className="label">To Date (Calendar)</label>
            <input
              type="date"
              className="input"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{ colorScheme: 'dark', minWidth: '160px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setPreset('today')} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '12px' }}>
            Today
          </button>
          <button type="button" onClick={() => setPreset('tomorrow')} className="btn btn-cyan" style={{ padding: '8px 14px', fontSize: '12px' }}>
            Tomorrow
          </button>
          <button type="button" onClick={() => setPreset('week')} className="btn btn-orange" style={{ padding: '8px 14px', fontSize: '12px' }}>
            Next 7 Days
          </button>
          <button type="button" onClick={() => setPreset('all')} className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '12px' }}>
            All Promised Dates
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
            Total Parents Promised
          </div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#fbbf24', marginTop: '6px' }}>
            {summary.totalParents}
          </div>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
            Total Expected Collection
          </div>
          <div style={{ fontSize: '28px', fontWeight: '900', color: '#34d399', marginTop: '6px' }}>
            {formatCurrency(summary.totalExpectedAmount)}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : list.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <div className="empty-state-title">No Promised Fee Deposits for Selected Date</div>
              <div className="empty-state-desc">
                Is date par kisi bhi parent ne next fee installment date mention nahi karwayi hai. Fee Management table mein &quot;Next Fee Date&quot; set karne par students yahan appear honge.
              </div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Sr#</th>
                  <th>Scholar No.</th>
                  <th>Student Name</th>
                  <th>Father&apos;s Name</th>
                  <th>Class</th>
                  <th>Phone</th>
                  <th>Promised Date</th>
                  <th>Remaining Due</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s, idx) => (
                  <tr key={s.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontFamily: 'monospace', fontWeight: '700', color: '#818cf8' }}>
                      {s.scholarNo || s.studentId || '—'}
                    </td>
                    <td style={{ fontWeight: '700' }}>{s.fullName}</td>
                    <td>{s.fatherName || '—'}</td>
                    <td>{s.courseName}{s.batchName ? ` (${s.batchName})` : ''}</td>
                    <td>{s.parentPhone || s.phone || '—'}</td>
                    <td>
                      <span className="badge badge-warning">
                        📅 {formatDateDDMMYYYY(s.nextFeePromiseDate)}
                      </span>
                    </td>
                    <td style={{ fontWeight: '800', color: '#f87171' }}>
                      {formatCurrency(s.remainingFee)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link href="/dashboard/fees" className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '11.5px' }}>
                        💰 Collect Fee
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
