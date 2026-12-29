export const KANBAN_STORAGE_KEY = 'dashboard-kanban-boards'

export const LABEL_COLOR_PRESETS = [
  {
    key: 'red',
    name: 'Red',
    bg: 'bg-[#fde4e2]',
    text: 'text-[#a33b35]',
    border: 'border-[#f4b9b4]',
    swatch: '#d95b54',
  },
  {
    key: 'yellow',
    name: 'Yellow',
    bg: 'bg-[#fef2cf]',
    text: 'text-[#8c6412]',
    border: 'border-[#f2d68a]',
    swatch: '#d9a429',
  },
  {
    key: 'green',
    name: 'Green',
    bg: 'bg-[#e1f2e6]',
    text: 'text-[#2e6b43]',
    border: 'border-[#b3ddc0]',
    swatch: '#42945e',
  },
  {
    key: 'blue',
    name: 'Blue',
    bg: 'bg-[#e0effb]',
    text: 'text-[#255d8c]',
    border: 'border-[#b2d5f1]',
    swatch: '#3a84c2',
  },
  {
    key: 'purple',
    name: 'Purple',
    bg: 'bg-[#ede5fa]',
    text: 'text-[#5b3b8c]',
    border: 'border-[#cfc0eb]',
    swatch: '#7c56b8',
  },
]

export const LABEL_PRESET_MAP = new Map(LABEL_COLOR_PRESETS.map((c) => [c.key, c]))

export function getLabelStyle(colorKey) {
  return LABEL_PRESET_MAP.get(colorKey) ?? LABEL_COLOR_PRESETS[3]
}

export function createKanbanId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function isDueDateOverdue(isoDate) {
  if (!isoDate) return false
  const now = new Date()
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
  return isoDate < todayISO
}

export function formatShortDueDate(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${d} ${months[m - 1] ?? ''} ${y}`
}
