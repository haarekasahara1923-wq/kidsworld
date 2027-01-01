'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'

const ROLE_LABELS: Record<string, { label: string; icon: string; color: string }> = {
  PARENT: { label: 'Parent / Guardian', icon: '👨‍👩‍👧', color: '#ec4899' },
  STUDENT: { label: 'Student', icon: '👨‍🎓', color: '#3b82f6' },
  TEACHER: { label: 'Teacher / Staff', icon: '👩‍🏫', color: '#10b981' },
  DRIVER: { label: 'Bus Driver', icon: '🚌', color: '#06b6d4' },
}

function RegisterFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteToken = searchParams.get('invite') || ''

  const [checkingInvite, setCheckingInvite] = useState(true)
  const [inviteError, setInviteError] = useState('')
  const [inviteData, setInviteData] = useState<any>(null)
  const [remainingSec, setRemainingSec] = useState<number | null>(null)

  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!inviteToken) {
      setCheckingInvite(false)
      setInviteError('Registration is Invite-Only. Please open the 15-minute invite link sent by your school on WhatsApp or SMS.')
      return
    }
    setCheckingInvite(true)
    fetch(`/api/invites?token=${encodeURIComponent(inviteToken)}`)
      .then(r => r.json())
      .then(d => {
        if (d.valid && d.invite) {
          setInviteData(d.invite)
          if (d.invite.targetEmail) setEmail(d.invite.targetEmail)
          if (d.invite.targetPhone) setPhone(d.invite.targetPhone)
          const diff = Math.max(0, Math.floor((new Date(d.invite.expiresAt).getTime() - Date.now()) / 1000))
          setRemainingSec(diff)
        } else {
          setInviteError(d.error || 'Invalid or expired invite link.')
        }
        setCheckingInvite(false)
      })
      .catch(() => {
        setInviteError('Could not verify invite link. Please try again.')
        setCheckingInvite(false)
      })
  }, [inviteToken])

  useEffect(() => {
    if (remainingSec === null || remainingSec <= 0) return
    const timer = setInterval(() => {
      setRemainingSec(prev => (prev !== null && prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [remainingSec !== null])

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (remainingSec !== null && remainingSec <= 0) {
      setError('This invite link has expired (15-minute limit). Please request a new invite link from your school.')
      return
    }

    if (!email.trim() && !phone.trim()) {
      setError('Email or Phone number is required')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inviteToken,
          name: inviteData.targetName,
          email: email.trim() || phone.trim(),
          phone: phone.trim(),
          password,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setError(data.error || 'Registration failed')
        setLoading(false)
        return
      }

      localStorage.setItem('scalevo_token', data.accessToken)
      localStorage.setItem('scalevo_user', JSON.stringify(data.user))
      localStorage.setItem('scalevo_tenant', JSON.stringify(data.tenant))
      localStorage.setItem('scalevo_refresh', data.refreshToken)

      const role = data.user?.role
      if (role === 'STUDENT') router.push('/portal/student')
      else if (role === 'PARENT') router.push('/portal/parent')
      else if (role === 'TEACHER') router.push('/portal/staff')
      else if (role === 'DRIVER') router.push('/portal/driver')
      else router.push('/dashboard')
    } catch (err: any) {
      setError(err?.message || 'Network error occurred')
      setLoading(false)
    }
  }

  const roleMeta = inviteData ? (ROLE_LABELS[inviteData.role] || { label: inviteData.role, icon: '👤', color: '#818cf8' }) : null

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #090d1a 0%, #111936 50%, #090d1a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: "'Inter', sans-serif" }}>
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.16) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '480px', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #6366f1, #ec4899)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 14px', boxShadow: '0 8px 30px rgba(236,72,153,0.35)', overflow: 'hidden' }}>
            {inviteData?.tenant?.logo ? (
              <img src={inviteData.tenant.logo} alt="School Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', background: 'white', padding: '4px' }} />
            ) : '🏫'}
          </div>
          <h1 style={{ fontSize: '22px', fontWeight: '900', color: 'white' }}>
            {inviteData?.tenant?.name || 'Kids World School'}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '13px', marginTop: '4px' }}>
            Protected Invite-Only Account Registration
          </p>
        </div>

        <div style={{ background: 'rgba(17, 24, 44, 0.92)', backdropFilter: 'blur(20px)', border: '1px solid rgba(129,140,248,0.28)', borderRadius: '20px', padding: '28px', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
          {checkingInvite ? (
            <div style={{ textAlign: 'center', padding: '32px 16px' }}>
              <div style={{ width: '36px', height: '36px', border: '3px solid rgba(99,102,241,0.3)', borderTopColor: '#818cf8', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 14px' }} />
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Verifying your invite link...</div>
            </div>
          ) : inviteError ? (
            <div style={{ textAlign: 'center', padding: '12px 4px' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔒</div>
              <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#fca5a5', marginBottom: '10px' }}>
                Invite Link Required / Expired
              </h2>
              <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, marginBottom: '20px' }}>
                {inviteError}
              </p>
              <div style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '12px', padding: '12px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginBottom: '20px', textAlign: 'left', lineHeight: 1.6 }}>
                🛡️ <strong>Security Protection:</strong> Sirf school me recorded Parents, Students, aur Staff hi apne registered WhatsApp/SMS par bheje gaye <strong>15-minute single-use invite link</strong> se sign up kar sakte hain.
              </div>
              <Link href="/login" style={{ display: 'inline-block', padding: '12px 28px', background: 'linear-gradient(135deg, #6366f1, #ec4899)', color: 'white', borderRadius: '10px', textDecoration: 'none', fontWeight: '700', fontSize: '14px' }}>
                🔑 Already Registered? Login →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Countdown & Role Banner */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '12px 14px', borderRadius: '12px', background: `${roleMeta!.color}18`, border: `1px solid ${roleMeta!.color}45`, marginBottom: '18px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '20px' }}>{roleMeta!.icon}</span>
                  <div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', fontWeight: '600' }}>Invited As</div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: 'white' }}>{roleMeta!.label}</div>
                  </div>
                </div>
                {remainingSec !== null && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '10px', color: '#fde68a', fontWeight: '700', textTransform: 'uppercase' }}>Link Expires In</div>
                    <div style={{ fontSize: '15px', fontWeight: '900', fontFamily: 'monospace', color: remainingSec <= 120 ? '#f87171' : '#fde047' }}>
                      ⏱ {formatCountdown(remainingSec)}
                    </div>
                  </div>
                )}
              </div>

              {/* Pre-filled Locked Name */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.6)', marginBottom: '6px' }}>Full Name (Verified by School)</label>
                <input
                  type="text"
                  value={inviteData?.targetName || ''}
                  readOnly
                  style={{ width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '10px', color: '#cbd5e1', fontSize: '14px', outline: 'none', boxSizing: 'border-box', cursor: 'not-allowed' }}
                />
              </div>

              {/* Phone */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.6)', marginBottom: '6px' }}>Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  style={{ width: '100%', padding: '10px 14px', background: '#18233f', border: '1px solid rgba(129,140,248,0.3)', borderRadius: '10px', color: 'white', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              {/* Email */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.6)', marginBottom: '6px' }}>Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{ width: '100%', padding: '10px 14px', background: '#18233f', border: '1px solid rgba(129,140,248,0.3)', borderRadius: '10px', color: 'white', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              {/* Password */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.6)', marginBottom: '6px' }}>Create Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    style={{ width: '100%', padding: '10px 48px 10px 14px', background: '#18233f', border: '1px solid rgba(129,140,248,0.3)', borderRadius: '10px', color: 'white', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '4px', top: 0, bottom: 0, width: '42px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'rgba(255,255,255,0.6)', marginBottom: '6px' }}>Confirm Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    style={{ width: '100%', padding: '10px 48px 10px 14px', background: '#18233f', border: '1px solid rgba(129,140,248,0.3)', borderRadius: '10px', color: 'white', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: 'absolute', right: '4px', top: 0, bottom: 0, width: '42px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px', marginBottom: '14px', fontSize: '13px', color: '#fca5a5' }}>⚠️ {error}</div>
              )}

              <button
                type="submit"
                disabled={loading || remainingSec === 0}
                style={{ width: '100%', padding: '13px', background: loading ? '#4f46e5' : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: loading || remainingSec === 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 6px 22px rgba(236,72,153,0.35)' }}
              >
                {loading ? 'Creating Account...' : '✨ Complete Registration & Login'}
              </button>
            </form>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#38bdf8', fontWeight: '700', textDecoration: 'none' }}>Sign In here</Link>
          </p>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#090d1a' }} />}>
      <RegisterFormContent />
    </Suspense>
  )
}
