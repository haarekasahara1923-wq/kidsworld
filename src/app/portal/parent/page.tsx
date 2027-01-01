'use client'
import { useAuth } from '@/contexts/AuthContext'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BirthdayCertificateModal } from '@/components/BirthdayCertificateModal'
import { StudentIdCard } from '@/components/StudentIdCard'
import { downloadSingleIdCardPDF } from '@/lib/idCardPdf'


export default function ParentHome() {
  const { user, token, tenant } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [notices, setNotices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [birthdayChild, setBirthdayChild] = useState<any>(null)
  const [idCardChild, setIdCardChild] = useState<any>(null)
  const [feeSummary, setFeeSummary] = useState<{ dueAmount: number } | null>(null)

  useEffect(() => {
    if (!token) return
    const h = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch('/api/parent', { headers: h }).then(r => r.json()),
      fetch('/api/notices', { headers: h }).then(r => r.json()),
      fetch('/api/parent/fee-ledger', { headers: h }).then(r => r.json()).catch(() => null),
    ]).then(([p, n, feeData]) => {
      const prof = p.profile;
      setProfile(prof)
      setNotices(n.notices?.slice(0, 3) || [])
      if (feeData?.success) {
        setFeeSummary({ dueAmount: feeData.summary?.dueAmount || 0 })
      }
      
      if (prof?.children?.length > 0) {
        const today = new Date();
        const bdayChild = prof.children.find((c: any) => {
          if (!c.dob) return false;
          const dob = new Date(c.dob);
          return dob.getDate() === today.getDate() && dob.getMonth() === today.getMonth();
        });
        if (bdayChild) setBirthdayChild(bdayChild);
      }

      setLoading(false)
    })
  }, [token])

  const children = profile?.children || []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', borderRadius: '16px', padding: '20px' }}>
        <div style={{ fontSize: '20px', fontWeight: '800', color: 'white' }}>Welcome! 👨‍👩‍👧‍👦</div>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>{user?.name}</div>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginTop: '2px' }}>Parent Portal</div>
      </div>

      {/* Blinking Next Fee Installment Reminder */}
      {children.some((c: any) => c.nextFeePromiseDate && Math.max(0, (c.totalFee || 0) - (c.paidFee || 0)) > 0) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <style>{`
            @keyframes kwFeeBlink {
              0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.55); border-color: rgba(251, 191, 36, 0.85); }
              50% { opacity: 0.72; box-shadow: 0 0 22px 4px rgba(239, 68, 68, 0.45); border-color: rgba(248, 113, 113, 0.95); }
            }
          `}</style>
          {children
            .filter((c: any) => c.nextFeePromiseDate && Math.max(0, (c.totalFee || 0) - (c.paidFee || 0)) > 0)
            .map((c: any) => {
              const rem = Math.max(0, (c.totalFee || 0) - (c.paidFee || 0))
              const dueStr = new Date(c.nextFeePromiseDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
              return (
                <Link key={`rem-${c.id}`} href="/portal/parent/fees" style={{ textDecoration: 'none' }}>
                  <div
                    style={{
                      background: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(239,68,68,0.22))',
                      border: '2px solid rgba(251,191,36,0.8)',
                      borderRadius: '14px',
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                      animation: 'kwFeeBlink 1.3s ease-in-out infinite',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>🔔</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#fde047' }}>
                          FEE REMINDER — {c.fullName}
                        </div>
                        <div style={{ fontSize: '12px', color: '#fef2f2', marginTop: '2px' }}>
                          Remaining Fee: <strong>₹{rem.toLocaleString('en-IN')}</strong> • Due Date: <strong>{dueStr}</strong>
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '11.5px', fontWeight: '800', color: 'white', background: 'rgba(239,68,68,0.85)', padding: '6px 12px', borderRadius: '8px' }}>
                      View Fee Ledger →
                    </span>
                  </div>
                </Link>
              )
            })}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
        <Link href="/portal/parent/children" style={{ textDecoration: 'none' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>👶</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Children</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#ec4899', marginTop: '2px' }}>{children.length}</div>
          </div>
        </Link>
        <Link href="/portal/parent/homework" style={{ textDecoration: 'none' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>📚</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Homework</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#8b5cf6', marginTop: '2px' }}>View</div>
          </div>
        </Link>
        <Link href="/portal/parent/exams" style={{ textDecoration: 'none' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>📑</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Test Marks</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#10b981', marginTop: '2px' }}>
              {children.reduce((acc: number, c: any) => acc + (c.examResults?.length || 0), 0)}
            </div>
          </div>
        </Link>
        <Link href="/portal/parent/notices" style={{ textDecoration: 'none' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>📢</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Notices</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#6366f1', marginTop: '2px' }}>{notices.length}</div>
          </div>
        </Link>
        <Link href="/portal/parent/admit-cards" style={{ textDecoration: 'none' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>🎫</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Admit Cards</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#10b981', marginTop: '2px' }}>View</div>
          </div>
        </Link>
        <Link href="/portal/parent/marksheets" style={{ textDecoration: 'none' }}>
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>🎓</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Marksheets</div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#a78bfa', marginTop: '2px' }}>PDF</div>
          </div>
        </Link>
        <Link href="/portal/parent/fees" style={{ textDecoration: 'none' }}>
          <div style={{ background: feeSummary && feeSummary.dueAmount > 0 ? 'rgba(239,68,68,0.1)' : '#1e293b', border: `1px solid ${feeSummary && feeSummary.dueAmount > 0 ? 'rgba(239,68,68,0.4)' : '#334155'}`, borderRadius: '14px', padding: '14px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: '26px', marginBottom: '6px' }}>💳</div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: 'white' }}>Fee Ledger</div>
            <div style={{ fontSize: '14px', fontWeight: '800', color: feeSummary && feeSummary.dueAmount > 0 ? '#f87171' : '#10b981', marginTop: '2px' }}>
              {feeSummary ? (feeSummary.dueAmount > 0 ? `₹${feeSummary.dueAmount.toLocaleString('en-IN')} Due` : 'Clear ✓') : 'View'}
            </div>
          </div>
        </Link>
      </div>

      {children.length > 0 && (
        <div>
          <div style={{ fontSize: '14px', fontWeight: '700', color: '#94a3b8', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Children Summary</div>
          {children.map((child: any) => {
            const todayAttendances = child.attendances?.filter((a: any) => new Date(a.date).toDateString() === new Date().toDateString())
            const presentToday = todayAttendances?.find((a: any) => a.status === 'PRESENT')
            const pendingFeeAmount = Math.max(0, child.totalFee - child.paidFee)
            
            return (
              <div key={child.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '16px', marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: 'white' }}>{child.fullName}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{child.course?.name} • {child.batch?.name}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button onClick={() => setIdCardChild(child)} style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: 'white', padding: '6px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>🪪 View ID Card</button>
                    <button onClick={() => downloadSingleIdCardPDF(child, profile?.tenant || tenant)} style={{ background: 'linear-gradient(135deg, #06b6d4, #2563eb)', border: 'none', color: 'white', padding: '6px 10px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>📥 PDF</button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                  <div style={{ flex: 1, background: '#0f172a', borderRadius: '10px', padding: '10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '18px' }}>{presentToday ? '✅' : '❓'}</div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Today's Att.</div>
                  </div>
                  <Link href="/portal/parent/fees" style={{ flex: 1, textDecoration: 'none' }}>
                    <div style={{ background: pendingFeeAmount > 0 ? 'rgba(239,68,68,0.15)' : '#0f172a', border: pendingFeeAmount > 0 ? '1px solid rgba(239,68,68,0.3)' : '1px solid transparent', borderRadius: '10px', padding: '10px', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ fontSize: '15px', fontWeight: '800', color: pendingFeeAmount > 0 ? '#f87171' : '#10b981' }}>
                        ₹{pendingFeeAmount.toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '3px' }}>Due Fees</div>
                      <div style={{ fontSize: '9px', color: '#6366f1', marginTop: '2px', fontWeight: '600' }}>View Ledger →</div>
                    </div>
                  </Link>
                </div>

                {child.examResults && child.examResults.length > 0 && (
                    <div style={{ marginTop: '16px', borderTop: '1px solid #334155', paddingTop: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Recent Exam Marks</span>
                          <Link href="/portal/parent/exams" style={{ fontSize: '11px', color: '#10b981', textDecoration: 'none', fontWeight: 600 }}>View All Marks →</Link>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {child.examResults.map((er: any) => (
                                <div key={er.id} style={{ display: 'flex', justifyContent: 'space-between', background: '#0f172a', padding: '8px 12px', borderRadius: '8px' }}>
                                    <div>
                                        <div style={{ fontSize: '13px', color: 'white', fontWeight: 600 }}>{er.exam?.title}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>{er.exam?.subject} • {new Date(er.exam?.date).toLocaleDateString('en-IN')}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '14px', fontWeight: 800, color: er.marksObtained >= (er.exam?.maxMarks * 0.4) ? '#10b981' : '#ef4444' }}>
                                            {er.marksObtained} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 400 }}>/ {er.exam?.maxMarks}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {children.length === 0 && !loading && (
        <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '14px', padding: '24px', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', marginBottom: '12px' }}>👶</div>
          <div style={{ fontSize: '14px', color: '#94a3b8' }}>No children linked yet</div>
          <Link href="/portal/parent/children" style={{ textDecoration: 'none', display: 'inline-block', marginTop: '12px', background: '#6366f1', color: 'white', borderRadius: '10px', padding: '10px 20px', fontSize: '13px', fontWeight: '600' }}>Link Children</Link>
        </div>
      )}

      {birthdayChild && (
        <BirthdayCertificateModal 
          isOpen={!!birthdayChild} 
          onClose={() => setBirthdayChild(null)}
          student={birthdayChild}
          school={tenant}
        />
      )}

      {idCardChild && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setIdCardChild(null)} style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: 'white', fontSize: '30px', cursor: 'pointer' }}>&times;</button>
            <StudentIdCard student={idCardChild} school={profile?.tenant || tenant} />
          </div>
        </div>
      )}
    </div>
  )
}
