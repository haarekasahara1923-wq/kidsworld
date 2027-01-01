export interface QuickActionDef {
  href: string
  icon: string
  label: string
  color: string
  gradient: string
  shadow: string
}

export const ALL_QUICK_ACTIONS: QuickActionDef[] = [
  {
    href: '/dashboard',
    icon: '🏠',
    label: 'Dashboard',
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, rgba(99,102,241,0.22), rgba(79,70,229,0.08))',
    shadow: 'rgba(99,102,241,0.25)',
  },
  {
    href: '/dashboard/analytics',
    icon: '📊',
    label: 'Analytics',
    color: '#c084fc',
    gradient: 'linear-gradient(135deg, rgba(168,85,247,0.22), rgba(139,92,246,0.08))',
    shadow: 'rgba(168,85,247,0.25)',
  },
  {
    href: '/dashboard/super-admin/manage-admins',
    icon: '👥',
    label: 'Manage Admins',
    color: '#34d399',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(5,150,105,0.08))',
    shadow: 'rgba(16,185,129,0.25)',
  },
  {
    href: '/dashboard/reports',
    icon: '📑',
    label: 'Reports',
    color: '#2dd4bf',
    gradient: 'linear-gradient(135deg, rgba(20,184,166,0.22), rgba(13,148,136,0.08))',
    shadow: 'rgba(20,184,166,0.25)',
  },
  {
    href: '/dashboard/courses',
    icon: '🏫',
    label: 'Classes & Batches',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.22), rgba(109,40,217,0.08))',
    shadow: 'rgba(139,92,246,0.25)',
  },
  {
    href: '/dashboard/students',
    icon: '👨‍🎓',
    label: 'All Students',
    color: '#60a5fa',
    gradient: 'linear-gradient(135deg, rgba(59,130,246,0.22), rgba(37,99,235,0.08))',
    shadow: 'rgba(59,130,246,0.25)',
  },
  {
    href: '/dashboard/students/add',
    icon: '➕',
    label: 'Add Student',
    color: '#34d399',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.24), rgba(5,150,105,0.08))',
    shadow: 'rgba(16,185,129,0.28)',
  },
  {
    href: '/dashboard/students/tc',
    icon: '📄',
    label: 'Generate TC',
    color: '#f472b6',
    gradient: 'linear-gradient(135deg, rgba(236,72,153,0.22), rgba(219,39,119,0.08))',
    shadow: 'rgba(236,72,153,0.25)',
  },
  {
    href: '/dashboard/id-cards',
    icon: '🪪',
    label: 'ID Cards',
    color: '#38bdf8',
    gradient: 'linear-gradient(135deg, rgba(14,165,233,0.24), rgba(79,70,229,0.1))',
    shadow: 'rgba(14,165,233,0.28)',
  },
  {
    href: '/dashboard/attendance',
    icon: '✅',
    label: 'Attendance',
    color: '#22d3ee',
    gradient: 'linear-gradient(135deg, rgba(6,182,212,0.22), rgba(8,145,178,0.08))',
    shadow: 'rgba(6,182,212,0.25)',
  },
  {
    href: '/dashboard/mock-tests',
    icon: '📝',
    label: 'Mock Tests',
    color: '#fb923c',
    gradient: 'linear-gradient(135deg, rgba(249,115,22,0.22), rgba(234,88,12,0.08))',
    shadow: 'rgba(249,115,22,0.25)',
  },
  {
    href: '/dashboard/exams',
    icon: '📑',
    label: 'Exams & Marks',
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(217,119,6,0.08))',
    shadow: 'rgba(245,158,11,0.25)',
  },
  {
    href: '/dashboard/admit-cards',
    icon: '🎫',
    label: 'Admit Cards',
    color: '#e879f9',
    gradient: 'linear-gradient(135deg, rgba(217,70,239,0.22), rgba(192,38,211,0.08))',
    shadow: 'rgba(217,70,239,0.25)',
  },
  {
    href: '/dashboard/exam-timetable',
    icon: '📅',
    label: 'Exam Time Table',
    color: '#38bdf8',
    gradient: 'linear-gradient(135deg, rgba(14,165,233,0.22), rgba(2,132,199,0.08))',
    shadow: 'rgba(14,165,233,0.25)',
  },
  {
    href: '/dashboard/marksheets',
    icon: '🎓',
    label: 'Marksheets',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.22), rgba(124,58,237,0.08))',
    shadow: 'rgba(139,92,246,0.25)',
  },
  {
    href: '/dashboard/ai-tools',
    icon: '🤖',
    label: 'AI Tools',
    color: '#f472b6',
    gradient: 'linear-gradient(135deg, rgba(236,72,153,0.22), rgba(168,85,247,0.08))',
    shadow: 'rgba(236,72,153,0.25)',
  },
  {
    href: '/dashboard/fees',
    icon: '💰',
    label: 'Fee Management',
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg, rgba(245,158,11,0.24), rgba(217,119,6,0.08))',
    shadow: 'rgba(245,158,11,0.28)',
  },
  {
    href: '/dashboard/fees/due-list',
    icon: '📅',
    label: 'Due Fee List',
    color: '#fb923c',
    gradient: 'linear-gradient(135deg, rgba(249,115,22,0.24), rgba(236,72,153,0.08))',
    shadow: 'rgba(249,115,22,0.28)',
  },
  {
    href: '/dashboard/reports/fee-ledger',
    icon: '📒',
    label: 'Fee Ledger',
    color: '#60a5fa',
    gradient: 'linear-gradient(135deg, rgba(59,130,246,0.22), rgba(37,99,235,0.08))',
    shadow: 'rgba(59,130,246,0.25)',
  },
  {
    href: '/dashboard/payments',
    icon: '💳',
    label: 'Payments / Receipts',
    color: '#34d399',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(5,150,105,0.08))',
    shadow: 'rgba(16,185,129,0.25)',
  },
  {
    href: '/dashboard/expenses',
    icon: '📉',
    label: 'Expenses',
    color: '#f87171',
    gradient: 'linear-gradient(135deg, rgba(239,68,68,0.22), rgba(220,38,38,0.08))',
    shadow: 'rgba(239,68,68,0.25)',
  },
  {
    href: '/dashboard/accounts/ledger',
    icon: '📗',
    label: 'School Ledger',
    color: '#4ade80',
    gradient: 'linear-gradient(135deg, rgba(34,197,94,0.22), rgba(22,163,74,0.08))',
    shadow: 'rgba(34,197,94,0.25)',
  },
  {
    href: '/dashboard/accounts/pnl',
    icon: '📊',
    label: 'P&L Account',
    color: '#38bdf8',
    gradient: 'linear-gradient(135deg, rgba(14,165,233,0.22), rgba(2,132,199,0.08))',
    shadow: 'rgba(14,165,233,0.25)',
  },
  {
    href: '/dashboard/teachers',
    icon: '👩‍🏫',
    label: 'Teachers & Staff',
    color: '#f472b6',
    gradient: 'linear-gradient(135deg, rgba(236,72,153,0.22), rgba(219,39,119,0.08))',
    shadow: 'rgba(236,72,153,0.25)',
  },
  {
    href: '/dashboard/leads',
    icon: '📈',
    label: 'Enquiry / Leads',
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, rgba(99,102,241,0.22), rgba(79,70,229,0.08))',
    shadow: 'rgba(99,102,241,0.25)',
  },
  {
    href: '/dashboard/transport',
    icon: '🚌',
    label: 'Transport',
    color: '#2dd4bf',
    gradient: 'linear-gradient(135deg, rgba(20,184,166,0.22), rgba(13,148,136,0.08))',
    shadow: 'rgba(20,184,166,0.25)',
  },
  {
    href: '/dashboard/whatsapp',
    icon: '💬',
    label: 'WhatsApp',
    color: '#4ade80',
    gradient: 'linear-gradient(135deg, rgba(34,197,94,0.22), rgba(22,163,74,0.08))',
    shadow: 'rgba(34,197,94,0.25)',
  },
  {
    href: '/dashboard/notices',
    icon: '📢',
    label: 'Publish Notice',
    color: '#fb923c',
    gradient: 'linear-gradient(135deg, rgba(249,115,22,0.22), rgba(234,88,12,0.08))',
    shadow: 'rgba(249,115,22,0.25)',
  },
  {
    href: '/dashboard/session-backup',
    icon: '💾',
    label: 'Session Backup',
    color: '#38bdf8',
    gradient: 'linear-gradient(135deg, rgba(14,165,233,0.22), rgba(2,132,199,0.08))',
    shadow: 'rgba(14,165,233,0.25)',
  },
  {
    href: '/dashboard/profile',
    icon: '🏢',
    label: 'School Profile',
    color: '#c084fc',
    gradient: 'linear-gradient(135deg, rgba(168,85,247,0.22), rgba(139,92,246,0.08))',
    shadow: 'rgba(168,85,247,0.25)',
  },
]

export const DEFAULT_FAVORITE_HREFS = [
  '/dashboard/students/add',
  '/dashboard/id-cards',
  '/dashboard/fees',
  '/dashboard/attendance',
  '/dashboard/students',
  '/dashboard/teachers',
  '/dashboard/notices',
  '/dashboard/reports',
]

export const FAVORITES_EVENT = 'kw-favorites-updated'

function getStorageKey(tenantId?: string | null) {
  return `kw_fav_quick_actions_${tenantId || 'default'}`
}

export function getFavoriteHrefs(tenantId?: string | null): string[] {
  if (typeof window === 'undefined') return DEFAULT_FAVORITE_HREFS
  try {
    const raw = localStorage.getItem(getStorageKey(tenantId))
    if (!raw) return DEFAULT_FAVORITE_HREFS
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed
  } catch {}
  return DEFAULT_FAVORITE_HREFS
}

export function setFavoriteHrefs(hrefs: string[], tenantId?: string | null) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(getStorageKey(tenantId), JSON.stringify(hrefs))
    window.dispatchEvent(new CustomEvent(FAVORITES_EVENT, { detail: hrefs }))
  } catch {}
}

export function toggleFavoriteHref(href: string, tenantId?: string | null): string[] {
  const current = getFavoriteHrefs(tenantId)
  const exists = current.includes(href)
  const next = exists ? current.filter(h => h !== href) : [...current, href]
  setFavoriteHrefs(next, tenantId)
  return next
}

export function getQuickActionDef(href: string): QuickActionDef {
  return (
    ALL_QUICK_ACTIONS.find(a => a.href === href) || {
      href,
      icon: '⚡',
      label: href.split('/').pop() || 'Action',
      color: '#818cf8',
      gradient: 'linear-gradient(135deg, rgba(99,102,241,0.22), rgba(79,70,229,0.08))',
      shadow: 'rgba(99,102,241,0.25)',
    }
  )
}
