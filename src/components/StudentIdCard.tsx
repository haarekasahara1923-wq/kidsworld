import React, { useState } from 'react';
import { downloadSingleIdCardPDF, openIdCardPrintPDF } from '@/lib/idCardPdf';

export function StudentIdCard({ student, school }: any) {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      await downloadSingleIdCardPDF(student, school);
    } catch {
      openIdCardPrintPDF([student], school, `${student.fullName}_ID_Card`);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    openIdCardPrintPDF([student], school, `${student.fullName}_ID_Card`);
  };

  const theme = school?.themeColor || '#4f46e5';
  const enrollNo = student?.scholarNo || student?.studentId || student?.id?.slice(0, 8)?.toUpperCase() || 'N/A';
  const sessionYear = `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      {/* Standard CR-80 ID Card Preview (2.125in x 3.375in = 54mm x 85.6mm) */}
      <div
        id={`id-card-${student.id}`}
        style={{
          width: '2.125in',
          height: '3.375in',
          background: 'white',
          borderRadius: '10px',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          fontFamily: 'sans-serif',
          color: '#0f172a',
          border: '1px solid #cbd5e1',
        }}
      >
        {/* Header Branding */}
        <div
          style={{
            background: `linear-gradient(135deg, ${theme}, #1e1b4b)`,
            color: 'white',
            padding: '10px 8px 8px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%', justifyContent: 'center' }}>
            {school?.logo ? (
              <img
                src={school.logo}
                alt="Logo"
                style={{ height: '26px', width: '26px', objectFit: 'contain', background: 'white', borderRadius: '5px', padding: '2px', flexShrink: 0 }}
                crossOrigin="anonymous"
              />
            ) : (
              <div style={{ fontSize: '18px', flexShrink: 0 }}>🏫</div>
            )}
            <div style={{ textAlign: 'left', minWidth: 0 }}>
              <div style={{ fontSize: '10px', fontWeight: '800', lineHeight: 1.15, textTransform: 'uppercase' }}>
                {school?.name || 'Kids World School'}
              </div>
              {school?.address && (
                <div style={{ fontSize: '6.5px', opacity: 0.85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '135px' }}>
                  {school.address}
                </div>
              )}
            </div>
          </div>
          <div style={{ fontSize: '7px', fontWeight: '800', letterSpacing: '0.6px', background: 'rgba(255,255,255,0.18)', borderRadius: '99px', padding: '2px 8px' }}>
            STUDENT ID CARD • {sessionYear}
          </div>
        </div>

        {/* Student Info */}
        <div style={{ flex: 1, padding: '8px 10px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
          <div
            style={{
              width: '64px',
              height: '72px',
              borderRadius: '8px',
              background: '#e2e8f0',
              overflow: 'hidden',
              border: `2px solid ${theme}`,
              flexShrink: 0,
            }}
          >
            {student?.photo ? (
              <img src={student.photo} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} crossOrigin="anonymous" />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px' }}>🧑‍🎓</div>
            )}
          </div>

          <div style={{ textAlign: 'center', width: '100%' }}>
            <div style={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase', color: theme, lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {student?.fullName}
            </div>
            <div style={{ fontSize: '8.5px', color: '#475569', fontWeight: '700', background: '#f1f5f9', borderRadius: '99px', padding: '2px 8px', display: 'inline-block', marginTop: '2px' }}>
              {[student?.course?.name, student?.batch?.name].filter(Boolean).join(' - ') || 'Student'}
            </div>
          </div>

          <div style={{ width: '100%', marginTop: 'auto', display: 'grid', gridTemplateColumns: '48px 1fr', gap: '2.5px 4px', fontSize: '8px', lineHeight: 1.25 }}>
            <div style={{ fontWeight: '700', color: '#64748b' }}>Enroll No:</div>
            <div style={{ fontWeight: '700', color: '#0f172a' }}>{enrollNo}</div>

            <div style={{ fontWeight: '700', color: '#64748b' }}>Father:</div>
            <div style={{ fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student?.fatherName || 'N/A'}</div>

            <div style={{ fontWeight: '700', color: '#64748b' }}>DOB:</div>
            <div style={{ fontWeight: '600' }}>{student?.dob ? new Date(student.dob).toLocaleDateString('en-IN') : 'N/A'}</div>

            <div style={{ fontWeight: '700', color: '#64748b' }}>Phone:</div>
            <div style={{ fontWeight: '600' }}>{student?.phone || 'N/A'}</div>
          </div>
        </div>

        {/* Authorised Signatory & Footer */}
        <div style={{ padding: '2px 10px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ fontSize: '6.5px', color: '#64748b', fontFamily: 'monospace' }}>
            {school?.schoolCode ? `ID: ${school.schoolCode}` : ''}
          </div>
          <div style={{ textAlign: 'center' }}>
            {school?.directorSign && (
              <img
                src={school.directorSign}
                alt="Auth. Signatory"
                style={{ height: '18px', maxWidth: '64px', objectFit: 'contain', display: 'block', margin: '0 auto 1px' }}
                crossOrigin="anonymous"
              />
            )}
            <div style={{ fontSize: '6.5px', fontWeight: '700', color: '#475569', borderTop: '0.8px solid #94a3b8', paddingTop: '1px' }}>
              Principal / Auth. Sign
            </div>
          </div>
        </div>
        <div style={{ background: theme, color: 'white', padding: '4px 6px', textAlign: 'center', fontSize: '6.5px', fontWeight: '600' }}>
          {school?.phone ? `Contact: ${school.phone}` : 'Official School Identity Card'}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={handleDownloadPDF}
          disabled={downloading}
          style={{
            background: 'linear-gradient(135deg, #6366f1, #ec4899)',
            color: 'white',
            border: 'none',
            padding: '9px 16px',
            borderRadius: '10px',
            fontWeight: '700',
            fontSize: '13px',
            cursor: downloading ? 'not-allowed' : 'pointer',
            opacity: downloading ? 0.7 : 1,
            boxShadow: '0 4px 14px rgba(236,72,153,0.35)',
          }}
        >
          {downloading ? '⏳ Generating PDF...' : '📥 Download PDF'}
        </button>
        <button
          onClick={handlePrint}
          style={{
            background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
            color: 'white',
            border: 'none',
            padding: '9px 16px',
            borderRadius: '10px',
            fontWeight: '700',
            fontSize: '13px',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(6,182,212,0.35)',
          }}
        >
          🖨️ Print ID Card
        </button>
      </div>
    </div>
  );
}
