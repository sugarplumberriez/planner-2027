export const READING_STORAGE_KEY = 'dashboard-reading-entries'

export const SPINE_COLOR_PRESETS = [
  { key: 'cream', name: 'Cream', hex: '#ece3d3' },
  { key: 'terracotta', name: 'Terracotta', hex: '#c87d65' },
  { key: 'sage', name: 'Sage green', hex: '#7f9878' },
  { key: 'dusty-blue', name: 'Dusty blue', hex: '#7494aa' },
  { key: 'mustard', name: 'Mustard', hex: '#d3a858' },
  { key: 'dusty-rose', name: 'Dusty rose', hex: '#c29093' },
]

export const SPINE_HEIGHT_OPTIONS = [
  { key: 'short', label: 'Short', px: 126, previewPx: 30 },
  { key: 'medium', label: 'Medium', px: 152, previewPx: 42 },
  { key: 'tall', label: 'Tall', px: 178, previewPx: 54 },
]

export const ENTRY_TYPES = [
  { key: 'book', label: 'Book' },
  { key: 'novel', label: 'Novel' },
  { key: 'substack', label: 'Substack' },
]

export const ENTRY_STATUSES = [
  { key: 'wishlist', label: 'Wishlist' },
  { key: 'reading', label: 'Reading' },
  { key: 'finished', label: 'Finished' },
]

export function createReadingId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function randomSpineColor() {
  return SPINE_COLOR_PRESETS[Math.floor(Math.random() * SPINE_COLOR_PRESETS.length)].hex
}

export function randomSpineHeight() {
  return SPINE_HEIGHT_OPTIONS[Math.floor(Math.random() * SPINE_HEIGHT_OPTIONS.length)].key
}

export function getSpineHeightPx(heightKey) {
  return SPINE_HEIGHT_OPTIONS.find((o) => o.key === heightKey)?.px ?? 152
}

/**
 * Mix a hex color toward white for magazine/Substack lighter tint.
 */
export function lightenHex(hex, amount = 0.42) {
  const clean = String(hex || '#ece3d3').replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#f4efe6'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const mix = (c) => Math.round(c + (255 - c) * amount)
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`
}

/**
 * Choose dark ink or warm paper text color for crisp legibility on any spine color.
 */
export function getContrastTextColor(hex) {
  const clean = String(hex || '#ece3d3').replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#3e3731'
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62 ? '#3b332c' : '#fdf9f2'
}
