'use client'
import { useState, useEffect } from 'react'

export interface InviteTarget {
  role: 'PARENT' | 'STUDENT' | 'TEACHER' | 'DRIVER'
  targetName: string
  targetPhone?: string
  targetEmail?: string
  studentId?: string
  teacherId?: string
  studentName?: string
}

export function InviteModal({
  isOpen,
  onClose,
  target,
  token,
  schoolName,
}: {
  isOpen: boolean
  onClose: () => void
  target: InviteTarget | null
  token: string | null
  schoolName?: string
}) {
  const [loading, setLoading] = useState(false)
  const [inviteUrl, setInviteUrl] = useState('')
  const [schoolWa, setSchoolWa] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [remainingSec, setRemainingSec] = useState(900)

  useEffect(() => {
    if (!isOpen || !target || !token) return
    setLoading(true)
    setError('')
    setInviteUrl('')
    setCopied(false)

    fetch('/api/invites', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        role: target.role,
        targetName: target.targetName,
        targetPhone: target.targetPhone || '',
        targetEmail: target.targetEmail || '',
        studentId: target.studentId,
        teacherId: target.teacherId,
      }),
    })
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setInviteUrl(d.inviteUrl)
          setSchoolWa(d.schoolWhatsApp || process.env.NEXT_PUBLIC_SCHOOL_WHATSAPP || '')
          setRemainingSec(900)
        } else {
          setError(d.error || 'Failed to create invite link')
        }
        setLoading(false)
      })
      .catch(() => {
        setError('Network error while generating invite link')
        setLoading(false)
      })
  }, [isOpen, target, token])

  useEffect(() => {
    if (!isOpen || !inviteUrl || remainingSec <= 0) return
    const timer = setInterval(() => {
      setRemainingSec(s => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [isOpen, inviteUrl, remainingSec])

  if (!isOpen || !target) return null

  const cleanDigits = (p?: string) => {
    const d = (p || '').replace(/\D/g, '')
    if (d.length === 10) return `91${d}`
    return d
  }

  const recipientPhone = cleanDigits(target.targetPhone)
  const roleLabel =
    target.role === 'PARENT'
      ? 'Parent Portal'
      : target.role === 'STUDENT'
      ? 'Student Portal'
      : target.role === 'TEACHER'
      ? 'Teacher / Staff Portal'
      : 'Driver Portal'

  const messageText = `🏫 *${schoolName || 'Kids World School'}*\n\nDear *${target.targetName}*,\nAapka *${roleLabel}* registration invite link ready hai${target.studentName ? ` (Student: ${target.studentName})` : ''}.\n\n🔗 *Signup Link (Valid for 15 Minutes Only):*\n${inviteUrl}\n\n⚠️ Yeh single-use link sirf 15 minutes ke liye valid hai. Kripya turant apna password set karke login karein.`

  const waHref = recipientPhone
    ? `https://wa.me/${recipientPhone}?text=${encodeURIComponent(messageText)}`
    : `https://wa.me/?text=${encodeURIComponent(messageText)}`

  const smsHref = `sms:${target.targetPhone || ''}?body=${encodeURIComponent(messageText.replace(/\*/g, ''))}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0')
  const secs = String(remainingSec % 60).padStart(2, '0')

  return (
    <div className="modal-overlay" style={{ zIndex: 3000 }} onClick={onClose}>
      <div className="modal" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontWeight: '800', fontSize: '18px', margin: 0 }}>
              🔗 Send 15-Min Invite Link
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
              {target.targetName} • {roleLabel}
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer' }}>✕</button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Generating 15-minute single-use invite link...</div>
          </div>
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: '12px', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.35)' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#fde047', textTransform: 'uppercase' }}>Single-Use Link Validity</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Registered Phone: <strong>{target.targetPhone || 'Not set'}</strong>
                </div>
              </div>
              <div style={{ fontSize: '18px', fontWeight: '900', fontFamily: 'monospace', color: '#fbbf24' }}>
                ⏱ {mins}:{secs}
              </div>
            </div>

            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', fontFamily: 'monospace', color: '#38bdf8', wordBreak: 'break-all' }}>
              {inviteUrl}
            </div>

            {schoolWa && (
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                School Official WhatsApp (ENV): <strong style={{ color: '#4ade80' }}>+{cleanDigits(schoolWa)}</strong>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-emerald"
                style={{ justifyContent: 'center', textDecoration: 'none', background: 'linear-gradient(135deg, #25d366, #128c7e)' }}
              >
                💬 Send on WhatsApp
              </a>
              <a
                href={smsHref}
                className="btn btn-cyan"
                style={{ justifyContent: 'center', textDecoration: 'none' }}
              >
                📱 Send via SMS
              </a>
            </div>

            <button onClick={copyLink} className="btn btn-primary" style={{ justifyContent: 'center', width: '100%' }}>
              {copied ? '✅ Invite Link Copied!' : '📋 Copy Invite Link'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
