/**
 * Standard CR-80 School ID Card HTML & Print/PDF Utilities
 * Standard CR-80 Vertical Size: 54mm x 85.6mm (2.125in x 3.375in)
 */

function escapeHtml(val: any): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function fmtDob(dob: any): string {
  if (!dob) return 'N/A'
  try {
    return new Date(dob).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return 'N/A'
  }
}

export function buildSingleIdCardMarkup(student: any, school: any): string {
  const theme = school?.themeColor || '#4f46e5'
  const schoolName = escapeHtml(school?.name || 'Kids World School')
  const schoolAddress = escapeHtml(school?.address || '')
  const schoolPhone = escapeHtml(school?.phone || '')
  const schoolCode = escapeHtml(school?.schoolCode || '')
  const logo = school?.logo || ''
  const directorSign = school?.directorSign || ''

  const fullName = escapeHtml(student?.fullName || 'Student')
  const fatherName = escapeHtml(student?.fatherName || 'N/A')
  const className = escapeHtml(
    [student?.course?.name, student?.batch?.name].filter(Boolean).join(' - ') || 'N/A'
  )
  const enrollNo = escapeHtml(
    student?.scholarNo || student?.studentId || student?.id?.slice(0, 8)?.toUpperCase() || 'N/A'
  )
  const dob = escapeHtml(fmtDob(student?.dob))
  const phone = escapeHtml(student?.phone || 'N/A')
  const address = escapeHtml(student?.address || '')
  const sessionYear = `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`

  return `
    <div class="cr80-card">
      <div class="cr80-header" style="background: linear-gradient(135deg, ${theme}, #1e1b4b);">
        <div class="cr80-brand-row">
          ${
            logo
              ? `<img src="${escapeHtml(logo)}" alt="Logo" class="cr80-logo" crossorigin="anonymous" />`
              : `<div class="cr80-logo-fallback">🏫</div>`
          }
          <div class="cr80-school-info">
            <div class="cr80-school-name">${schoolName}</div>
            ${schoolAddress ? `<div class="cr80-school-addr">${schoolAddress}</div>` : ''}
          </div>
        </div>
        <div class="cr80-pill">STUDENT IDENTITY CARD • ${sessionYear}</div>
      </div>

      <div class="cr80-body">
        <div class="cr80-photo-wrap" style="border-color: ${theme};">
          ${
            student?.photo
              ? `<img src="${escapeHtml(student.photo)}" alt="Photo" class="cr80-photo" crossorigin="anonymous" />`
              : `<div class="cr80-photo-fallback">🧑‍🎓</div>`
          }
        </div>

        <div class="cr80-student-name" style="color: ${theme};">${fullName}</div>
        <div class="cr80-class-badge">${className}</div>

        <div class="cr80-details">
          <div class="cr80-row"><span class="k">Enroll No:</span><span class="v">${enrollNo}</span></div>
          <div class="cr80-row"><span class="k">Father:</span><span class="v">${fatherName}</span></div>
          <div class="cr80-row"><span class="k">DOB:</span><span class="v">${dob}</span></div>
          <div class="cr80-row"><span class="k">Phone:</span><span class="v">${phone}</span></div>
          ${address ? `<div class="cr80-row"><span class="k">Address:</span><span class="v">${address}</span></div>` : ''}
        </div>
      </div>

      <div class="cr80-footer">
        <div class="cr80-sign-row">
          <div class="cr80-code">${schoolCode ? `ID: ${schoolCode}` : ''}</div>
          <div class="cr80-sign-box">
            ${
              directorSign
                ? `<img src="${escapeHtml(directorSign)}" alt="Sign" class="cr80-sign-img" crossorigin="anonymous" />`
                : ''
            }
            <div class="cr80-sign-line">Principal / Auth. Sign</div>
          </div>
        </div>
        <div class="cr80-bottom-strip" style="background: ${theme};">
          ${schoolPhone ? `Contact: ${schoolPhone}` : 'Official School Identity Card'}
        </div>
      </div>
    </div>
  `
}

const CARD_STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; background: #fff; color: #0f172a; }
  .cr80-card {
    width: 54mm;
    height: 85.6mm;
    background: #ffffff;
    border: 0.3mm solid #cbd5e1;
    border-radius: 2.5mm;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .cr80-header {
    padding: 2.4mm 2.5mm 2mm;
    color: #ffffff;
    text-align: center;
  }
  .cr80-brand-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.8mm;
  }
  .cr80-logo {
    width: 7.5mm;
    height: 7.5mm;
    object-fit: contain;
    background: #ffffff;
    border-radius: 1.4mm;
    padding: 0.4mm;
    flex-shrink: 0;
  }
  .cr80-logo-fallback {
    width: 7.5mm;
    height: 7.5mm;
    border-radius: 1.4mm;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 4mm;
    flex-shrink: 0;
  }
  .cr80-school-info {
    text-align: left;
    min-width: 0;
  }
  .cr80-school-name {
    font-size: 2.65mm;
    font-weight: 800;
    line-height: 1.15;
    text-transform: uppercase;
    letter-spacing: 0.1mm;
  }
  .cr80-school-addr {
    font-size: 1.75mm;
    opacity: 0.88;
    line-height: 1.15;
    margin-top: 0.3mm;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 38mm;
  }
  .cr80-pill {
    margin-top: 1.4mm;
    font-size: 1.85mm;
    font-weight: 800;
    letter-spacing: 0.25mm;
    background: rgba(255,255,255,0.18);
    border-radius: 99px;
    padding: 0.5mm 2mm;
    display: inline-block;
  }
  .cr80-body {
    flex: 1;
    padding: 2.2mm 2.8mm 1mm;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .cr80-photo-wrap {
    width: 17.5mm;
    height: 20mm;
    border-radius: 2mm;
    border: 0.55mm solid #4f46e5;
    overflow: hidden;
    background: #f1f5f9;
    margin-bottom: 1.4mm;
    flex-shrink: 0;
  }
  .cr80-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .cr80-photo-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 8mm;
  }
  .cr80-student-name {
    font-size: 3.1mm;
    font-weight: 900;
    text-transform: uppercase;
    text-align: center;
    line-height: 1.15;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .cr80-class-badge {
    font-size: 2.15mm;
    font-weight: 700;
    color: #475569;
    background: #f1f5f9;
    padding: 0.45mm 2.2mm;
    border-radius: 99px;
    margin-top: 0.8mm;
    margin-bottom: 1.6mm;
  }
  .cr80-details {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.85mm;
    font-size: 2.15mm;
    line-height: 1.25;
  }
  .cr80-row {
    display: flex;
    gap: 1.2mm;
    align-items: baseline;
  }
  .cr80-row .k {
    font-weight: 700;
    color: #64748b;
    width: 13mm;
    flex-shrink: 0;
  }
  .cr80-row .v {
    font-weight: 600;
    color: #0f172a;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
  }
  .cr80-footer {
    margin-top: auto;
  }
  .cr80-sign-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 0.5mm 2.5mm 1.2mm;
  }
  .cr80-code {
    font-size: 1.75mm;
    color: #64748b;
    font-family: monospace;
  }
  .cr80-sign-box {
    text-align: center;
  }
  .cr80-sign-img {
    height: 4.5mm;
    max-width: 16mm;
    object-fit: contain;
    display: block;
    margin: 0 auto 0.3mm;
  }
  .cr80-sign-line {
    font-size: 1.75mm;
    font-weight: 700;
    color: #475569;
    border-top: 0.25mm solid #94a3b8;
    padding-top: 0.4mm;
  }
  .cr80-bottom-strip {
    color: #ffffff;
    text-align: center;
    font-size: 1.85mm;
    font-weight: 600;
    padding: 1mm 2mm;
  }
`

/**
 * Opens a print-to-PDF window sized to Standard CR-80 ID Card (54mm x 85.6mm)
 * for a single student, or A4 grid of CR-80 cards for an entire class.
 */
export function openIdCardPrintPDF(students: any[], school: any, title?: string) {
  if (!students || students.length === 0) return
  const isSingle = students.length === 1
  const cardsHtml = students.map(s => buildSingleIdCardMarkup(s, school)).join('')

  const pageCss = isSingle
    ? `@page { size: 54mm 85.6mm; margin: 0; }
       body { display: flex; justify-content: center; align-items: center; min-height: 85.6mm; }`
    : `@page { size: A4 portrait; margin: 8mm; }
       .bulk-grid {
         display: grid;
         grid-template-columns: repeat(3, 54mm);
         gap: 6mm 8mm;
         justify-content: center;
       }`

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title || (isSingle ? `${students[0].fullName} - ID Card` : 'Class ID Cards'))}</title>
  <style>
    ${CARD_STYLES}
    ${pageCss}
    @media print {
      body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  </style>
</head>
<body>
  ${isSingle ? cardsHtml : `<div class="bulk-grid">${cardsHtml}</div>`}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 350);
    };
  </script>
</body>
</html>`

  const win = window.open('', '_blank')
  if (win) {
    win.document.open()
    win.document.write(html)
    win.document.close()
  }
}

/**
 * Direct PDF file download using locally bundled html2pdf.js at CR-80 size (54mm x 85.6mm)
 */
export async function downloadSingleIdCardPDF(student: any, school: any) {
  if (typeof window === 'undefined' || !student) return
  const html2pdfModule = await import('html2pdf.js')
  const html2pdf = html2pdfModule.default || html2pdfModule

  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.left = '-9999px'
  container.style.top = '0'
  container.innerHTML = `<style>${CARD_STYLES}</style>${buildSingleIdCardMarkup(student, school)}`
  document.body.appendChild(container)

  const cardEl = container.querySelector('.cr80-card') as HTMLElement
  try {
    await html2pdf()
      .set({
        margin: 0,
        filename: `${(student.fullName || 'Student').replace(/\s+/g, '_')}_ID_Card.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 3, useCORS: true },
        jsPDF: { unit: 'mm', format: [54, 85.6], orientation: 'portrait' },
      })
      .from(cardEl)
      .save()
  } finally {
    document.body.removeChild(container)
  }
}
