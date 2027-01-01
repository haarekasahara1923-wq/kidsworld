'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { StudentIdCard } from '@/components/StudentIdCard'
import { downloadSingleIdCardPDF, openIdCardPrintPDF } from '@/lib/idCardPdf'

export default function IdCardsPage() {
  const { token, tenant } = useAuth()
  const [courses, setCourses] = useState<any[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState('')
  const [students, setStudents] = useState<any[]>([])
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [bulkMode, setBulkMode] = useState(false)
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    setLoadingCourses(true)
    fetch('/api/courses', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => {
        setCourses(d.data || d.courses || [])
        setLoadingCourses(false)
      })
      .catch(() => setLoadingCourses(false))
  }, [token])

  useEffect(() => {
    if (!token || !selectedCourseId) {
      setStudents([])
      setSelectedStudentId('')
      return
    }
    setLoadingStudents(true)
    fetch(`/api/students?courseId=${selectedCourseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => {
        const list = d.data || d.students || []
        setStudents(list)
        setSelectedStudentId('')
        setLoadingStudents(false)
      })
      .catch(() => setLoadingStudents(false))
  }, [token, selectedCourseId])

  const selectedCourse = courses.find(c => c.id === selectedCourseId)
  const selectedStudent = students.find(s => s.id === selectedStudentId) || null
  const displayedStudents = selectedStudentId
    ? students.filter(s => s.id === selectedStudentId)
    : students

  const handleDownloadStudentPDF = async (student: any) => {
    setDownloadingId(student.id)
    try {
      await downloadSingleIdCardPDF(student, tenant)
    } catch {
      openIdCardPrintPDF([student], tenant, `${student.fullName}_ID_Card`)
    } finally {
      setDownloadingId(null)
    }
  }

  const handleDownloadBulkClassPDF = () => {
    if (students.length === 0) return
    const classTitle = `${selectedCourse?.name || 'Class'} - All Student ID Cards`
    openIdCardPrintPDF(students, tenant, classTitle)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 55%, #10b981 100%)',
          borderRadius: '20px',
          padding: '22px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: '0 12px 32px rgba(6, 182, 212, 0.25)',
        }}
      >
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '900', color: 'white', margin: 0 }}>
            🪪 Student ID Cards
          </h1>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', marginTop: '4px' }}>
            Standard CR-80 ID Card Size (54mm × 85.6mm) • School Profile Branding • Print &amp; PDF Ready
          </p>
        </div>

        {/* Entire Class Switch */}
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'rgba(0,0,0,0.28)',
            border: '1px solid rgba(255,255,255,0.25)',
            borderRadius: '14px',
            padding: '10px 16px',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: 'white' }}>
              Entire Class Bulk Mode
            </div>
            <div style={{ fontSize: '10.5px', color: 'rgba(255,255,255,0.72)' }}>
              {bulkMode ? 'ON — Download all class ID cards' : 'OFF — Individual student mode'}
            </div>
          </div>
          <div
            onClick={(e) => {
              e.preventDefault()
              setBulkMode(prev => !prev)
            }}
            role="switch"
            aria-checked={bulkMode}
            style={{
              width: '48px',
              height: '26px',
              borderRadius: '999px',
              background: bulkMode
                ? 'linear-gradient(135deg, #10b981, #22d3ee)'
                : 'rgba(255,255,255,0.22)',
              position: 'relative',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: 'white',
                position: 'absolute',
                top: '3px',
                left: bulkMode ? '25px' : '3px',
                transition: 'left 0.2s ease',
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
              }}
            />
          </div>
        </label>
      </div>

      {/* Dropdown Controls */}
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', alignItems: 'end' }}>
        <div>
          <label className="label">1. Select Class *</label>
          <select
            className="input"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            disabled={loadingCourses}
          >
            <option value="">{loadingCourses ? 'Loading classes...' : '-- Select a Class --'}</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {selectedCourseId && !bulkMode && (
          <div>
            <label className="label">2. Select Student (Optional filter)</label>
            <select
              className="input"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              disabled={loadingStudents}
            >
              <option value="">
                {loadingStudents ? 'Loading students...' : `All Students in ${selectedCourse?.name || 'Class'} (${students.length})`}
              </option>
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.fullName} {s.scholarNo ? `(${s.scholarNo})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedCourseId && bulkMode && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={handleDownloadBulkClassPDF}
              disabled={loadingStudents || students.length === 0}
              className="btn btn-primary"
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '12px 18px',
                background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                opacity: loadingStudents || students.length === 0 ? 0.55 : 1,
              }}
            >
              📥 Download / Print Entire Class ID Cards ({students.length} Students)
            </button>
          </div>
        )}
      </div>

      {/* Empty / Prompt States */}
      {!selectedCourseId && (
        <div className="card empty-state">
          <div className="empty-state-icon">🪪</div>
          <div className="empty-state-title">Select a Class to View Student ID Cards</div>
          <div className="empty-state-desc">
            Upar dropdown se class select karein. Har student ka School ID Card auto-generated hai — aap single student PDF download kar sakte hain ya Bulk Mode switch ON karke poori class ke ID Cards ek saath download kar sakte hain.
          </div>
        </div>
      )}

      {selectedCourseId && loadingStudents && (
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '40px' }}>
          <div className="spinner" />
          <span style={{ color: 'var(--text-secondary)' }}>Loading students...</span>
        </div>
      )}

      {selectedCourseId && !loadingStudents && students.length === 0 && (
        <div className="card empty-state">
          <div className="empty-state-icon">👨‍🎓</div>
          <div className="empty-state-title">No Students Found in {selectedCourse?.name}</div>
          <div className="empty-state-desc">Is class mein abhi koi student enrolled nahi hai.</div>
        </div>
      )}

      {/* Single Selected Student Live Preview */}
      {selectedStudent && !bulkMode && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '24px' }}>
          <div style={{ fontSize: '13px', fontWeight: '700', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Live CR-80 ID Card Preview
          </div>
          <StudentIdCard student={selectedStudent} school={tenant} />
        </div>
      )}

      {/* Class Students List with Download PDF button next to each student */}
      {selectedCourseId && !loadingStudents && displayedStudents.length > 0 && (
        <div className="card">
          <div className="section-header" style={{ marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 className="section-title" style={{ margin: 0 }}>
                {selectedCourse?.name} — Students ({displayedStudents.length})
              </h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Har student ke saamne Download PDF ya Print button se standard ID card download karein
              </p>
            </div>
            {bulkMode && (
              <button
                onClick={handleDownloadBulkClassPDF}
                className="btn btn-emerald"
              >
                🖨️ Print / Save All {students.length} Cards
              </button>
            )}
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Student Name</th>
                  <th>Enroll / Scholar No.</th>
                  <th>Father&apos;s Name</th>
                  <th>DOB</th>
                  <th>Phone</th>
                  <th style={{ textAlign: 'right' }}>ID Card Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedStudents.map(student => (
                  <tr key={student.id}>
                    <td>
                      <div style={{ width: '38px', height: '38px', borderRadius: '8px', overflow: 'hidden', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                        {student.photo ? (
                          <img src={student.photo} alt={student.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <span>🧑‍🎓</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700' }}>{student.fullName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {student.course?.name}{student.batch?.name ? ` • ${student.batch.name}` : ''}
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontWeight: '700', color: '#38bdf8' }}>
                      {student.scholarNo || student.studentId || student.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td>{student.fatherName || '—'}</td>
                    <td>{student.dob ? new Date(student.dob).toLocaleDateString('en-IN') : '—'}</td>
                    <td>{student.phone || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => handleDownloadStudentPDF(student)}
                          disabled={downloadingId === student.id}
                          className="btn btn-primary"
                          style={{ padding: '7px 12px', fontSize: '12px' }}
                        >
                          {downloadingId === student.id ? '⏳ Saving...' : '📥 Download PDF'}
                        </button>
                        <button
                          onClick={() => openIdCardPrintPDF([student], tenant, `${student.fullName}_ID_Card`)}
                          className="btn btn-cyan"
                          style={{ padding: '7px 12px', fontSize: '12px' }}
                        >
                          🖨️ Print
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
