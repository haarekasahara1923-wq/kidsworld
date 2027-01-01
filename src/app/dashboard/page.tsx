'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import { getFavoriteHrefs, toggleFavoriteHref, getQuickActionDef, FAVORITES_EVENT } from '@/lib/quickActions'

export default function AdminDashboard() {
  const { token, tenant, user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showBroadcastModal, setShowBroadcastModal] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [favoriteHrefs, setFavoriteHrefs] = useState<string[]>([])
  const isSuperAdmin = user?.role === 'SUPER_ADMIN'

  useEffect(() => {
    setFavoriteHrefs(getFavoriteHrefs(tenant?.id))
    const onFavUpdate = (e: Event) => {
      const detail = (e as CustomEvent<string[]>).detail
      if (Array.isArray(detail)) setFavoriteHrefs(detail)
      else setFavoriteHrefs(getFavoriteHrefs(tenant?.id))
    }
    window.addEventListener(FAVORITES_EVENT, onFavUpdate)
    return () => window.removeEventListener(FAVORITES_EVENT, onFavUpdate)
  }, [tenant?.id])

  const handleUnfavorite = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    e.stopPropagation()
    const next = toggleFavoriteHref(href, tenant?.id)
    setFavoriteHrefs(next)
  }

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedCode(id)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch { }
  }

  useEffect(() => {
    if (!token) return
    fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.success) setStats(d.data.overview); setLoading(false) })
  }, [token])

  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

  const quickStats = stats ? [
    { label: 'Total Students', value: stats.totalStudents, icon: '👨‍🎓', color: '#818cf8', bg: 'linear-gradient(135deg, rgba(99,102,241,0.22), rgba(79,70,229,0.06))' },
    { label: 'Total Revenue', value: fmt(stats.totalRevenue || 0), icon: '💰', color: '#34d399', bg: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(5,150,105,0.06))' },
    { label: "Today's Collection", value: fmt(stats.thisMonthRevenue || 0), icon: '📈', color: '#fbbf24', bg: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(217,119,6,0.06))' },
    { label: 'Outstanding', value: fmt(stats.totalOutstanding || 0), icon: '⚠️', color: '#f87171', bg: 'linear-gradient(135deg, rgba(239,68,68,0.22), rgba(220,38,38,0.06))' },
    { label: 'Teachers', value: stats.totalTeachers, icon: '👩‍🏫', color: '#f472b6', bg: 'linear-gradient(135deg, rgba(236,72,153,0.22), rgba(219,39,119,0.06))' },
    { label: 'Active Students', value: stats.activeStudents, icon: '✅', color: '#22d3ee', bg: 'linear-gradient(135deg, rgba(6,182,212,0.22), rgba(8,145,178,0.06))' },
  ] : []

  const actionButtons = favoriteHrefs.map(getQuickActionDef)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Welcome Banner */}
      <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 48%, #ec4899 100%)', borderRadius: '20px', padding: '26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxShadow: '0 14px 40px rgba(99, 102, 241, 0.28)', border: '1px solid rgba(255,255,255,0.16)' }}>
        <div>
          <div style={{ fontSize: '22px', fontWeight: '800', color: 'white' }}>{tenant?.name || 'School'} Dashboard 🏫</div>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {user?.role === 'SUPER_ADMIN' && (
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {tenant?.schoolCode && (
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700', marginBottom: '2px' }}>App School ID</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '900', color: '#fde047', fontFamily: 'monospace' }}>{tenant.schoolCode}</span>
                    <button onClick={() => navigator.clipboard.writeText(tenant.schoolCode!)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} title="Copy">📋</button>
                  </div>
                </div>
              )}
              {tenant?.registrationCode && (
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700', marginBottom: '2px' }}>Reg / School Code</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '900', color: '#6ee7b7', fontFamily: 'monospace' }}>{tenant.registrationCode}</span>
                    <button onClick={() => navigator.clipboard.writeText(tenant.registrationCode!)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} title="Copy">📋</button>
                  </div>
                </div>
              )}
              {tenant?.diseCode && (
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)' }}>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700', marginBottom: '2px' }}>DISE Code</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '900', color: '#93c5fd', fontFamily: 'monospace' }}>{tenant.diseCode}</span>
                    <button onClick={() => navigator.clipboard.writeText(tenant.diseCode!)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px' }} title="Copy">📋</button>
                  </div>
                </div>
              )}
              {tenant?.schoolCode && (
                <button onClick={() => setShowBroadcastModal(true)} style={{ padding: '0 16px', background: 'rgba(253,224,71,0.2)', border: '1px solid rgba(253,224,71,0.4)', borderRadius: '10px', color: '#fef08a', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                  📢 Broadcast
                </button>
              )}
            </div>
          )}
          <div style={{ fontSize: '48px', display: 'none' /* hidden for space if needed, or keep: display:'block' */ }}>🎓</div>
        </div>
      </div>

      {/* Quick Stats */}
      {!loading && quickStats.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px' }}>
          {quickStats.map(s => (
            <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}38`, borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: `0 6px 20px ${s.color}14` }}>
              <div style={{ fontSize: '26px', marginBottom: '6px' }}>{s.icon}</div>
              <div style={{ fontSize: '18px', fontWeight: '900', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '3px', fontWeight: '600' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons Grid (Super Admin Favourites) */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⚡ Quick Actions</span>
            <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 10px', borderRadius: '999px', background: 'linear-gradient(135deg, rgba(250,204,21,0.18), rgba(249,115,22,0.15))', color: '#fde047', border: '1px solid rgba(250,204,21,0.35)' }}>
              ★ {actionButtons.length} Pinned
            </span>
          </div>
          {isSuperAdmin && (
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              Sidebar me ★/☆ se buttons add ya remove karein
            </div>
          )}
        </div>
        {actionButtons.length === 0 ? (
          <div style={{ background: 'var(--surface)', border: '1px dashed rgba(129,140,248,0.35)', borderRadius: '16px', padding: '28px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
            Abhi koi Quick Action pinned nahi hai. Sidebar mein kisi bhi module ke saamne <strong style={{ color: '#facc15' }}>☆</strong> par click karke yahan pin karein.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '14px' }}>
            {actionButtons.map(a => (
              <Link key={a.href} href={a.href} style={{ textDecoration: 'none', position: 'relative' }}>
                <div
                  style={{
                    background: a.gradient,
                    border: `1px solid ${a.color}45`,
                    borderRadius: '16px',
                    padding: '20px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: `0 6px 20px ${a.shadow}`,
                    position: 'relative',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = `0 10px 28px ${a.shadow}`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = `0 6px 20px ${a.shadow}`
                  }}
                >
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={(e) => handleUnfavorite(e, a.href)}
                      title="Unfavourite (remove from Quick Actions)"
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        background: 'rgba(0,0,0,0.28)',
                        border: '1px solid rgba(250,204,21,0.45)',
                        color: '#facc15',
                        borderRadius: '6px',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '12px',
                        padding: 0,
                      }}
                    >
                      ★
                    </button>
                  )}
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    background: `${a.color}25`,
                    border: `1px solid ${a.color}55`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                  }}>{a.icon}</div>
                  <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#f8fafc', lineHeight: '1.3' }}>{a.label}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* BROADCAST MODAL */}
      {showBroadcastModal && tenant && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}
          onClick={e => e.target === e.currentTarget && setShowBroadcastModal(false)}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '24px', padding: '36px', width: '100%', maxWidth: '540px', boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{ fontSize: '56px', marginBottom: '12px' }}>📢</div>
              <h3 style={{ fontWeight: '900', fontSize: '22px', color: 'var(--text)', marginBottom: '6px' }}>Broadcast School ID</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.6' }}>
                Share this Unique School ID with all <strong style={{ color: '#fbbf24' }}>Teachers, Parents, and Students</strong> of <strong style={{ color: 'var(--text)' }}>{tenant.name}</strong>.<br />
                They will need this ID when signing up/logging in.
              </p>
            </div>

            {/* Big School Code Display */}
            <div style={{ background: 'rgba(251,191,36,0.08)', border: '2px solid rgba(251,191,36,0.4)', borderRadius: '16px', padding: '24px', textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: 'rgba(251,191,36,0.6)', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '10px' }}>Unique School ID</div>
              <div style={{ fontSize: '36px', fontWeight: '900', color: '#fbbf24', fontFamily: 'monospace', letterSpacing: '4px', marginBottom: '16px' }}>
                {tenant.schoolCode}
              </div>
              <button
                onClick={() => copyToClipboard(tenant.schoolCode!, 'code')}
                style={{
                  padding: '10px 24px', background: copiedCode === 'code' ? 'rgba(16,185,129,0.2)' : 'rgba(251,191,36,0.15)',
                  border: `1px solid ${copiedCode === 'code' ? 'rgba(16,185,129,0.5)' : 'rgba(251,191,36,0.4)'}`,
                  borderRadius: '10px', color: copiedCode === 'code' ? '#34d399' : '#fbbf24',
                  fontSize: '14px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px'
                }}>
                {copiedCode === 'code' ? '✅ Copied!' : '📋 Copy School ID'}
              </button>
            </div>

            {/* Instructions */}
            <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '10px' }}>📋 Broadcast Message (Copy & Send)</div>
              <div style={{ fontSize: '13px', color: 'var(--text)', lineHeight: '1.8', fontStyle: 'italic', background: 'var(--surface-2)', borderRadius: '8px', padding: '12px' }}>
                🏫 <strong style={{ color: 'var(--text)' }}>Important — School Registration ID</strong><br />
                Dear Teachers, Parents & Students of <strong style={{ color: '#fbbf24' }}>{tenant.name}</strong>,<br /><br />
                Please use the following <strong>Unique School ID</strong> when signing up to the Kids World School Management System:<br /><br />
                🔑 <strong style={{ color: '#fbbf24', fontFamily: 'monospace', fontSize: '16px', letterSpacing: '2px' }}>{tenant.schoolCode}</strong><br /><br />
                This School ID ensures your data is securely linked to our school. Please do not share it outside.<br /><br />
                — School Administration
              </div>
              <button
                onClick={() => copyToClipboard(
                  `🏫 Important — School Registration ID\nDear Teachers, Parents & Students of ${tenant.name},\n\nPlease use the following Unique School ID when signing up to the Kids World School Management System:\n\n🔑 ${tenant.schoolCode}\n\nThis School ID ensures your data is securely linked to our school. Please do not share it outside.\n\n— School Administration`,
                  'msg'
                )}
                style={{ marginTop: '10px', padding: '7px 16px', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '8px', color: '#a5b4fc', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                {copiedCode === 'msg' ? '✅ Message Copied!' : '📱 Copy Full Message'}
              </button>
            </div>

            <button onClick={() => setShowBroadcastModal(false)}
              style={{ width: '100%', padding: '12px', background: 'var(--surface-1)', border: '1px solid var(--border)', borderRadius: '12px', color: 'var(--text-muted)', fontSize: '14px', cursor: 'pointer', fontWeight: '600' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
