export const TAX_RATE = 0.12

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function parseISODate(iso) {
  if (!iso) return null
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return null
  const date = new Date(year, month - 1, day)
  if (Number.isNaN(date.getTime())) return null
  return date
}

export function getNights(checkIn, checkOut) {
  const start = parseISODate(checkIn)
  const end = parseISODate(checkOut)
  if (!start || !end) return 0
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY)
  return diff > 0 ? diff : 0
}

export function formatDisplayDate(iso, options = { day: 'numeric', month: 'short' }) {
  const date = parseISODate(iso)
  if (!date) return 'Select date'
  return date.toLocaleDateString('en-IN', options)
}

export function formatLongDate(iso) {
  return formatDisplayDate(iso, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatINR(amount) {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`
}

export function getRoomCapacity(room) {
  const match = String(room?.guests || '').match(/\d+/)
  return match ? Number(match[0]) : 2
}

export function computePricing(room, nights) {
  const safeNights = Math.max(0, nights)
  const roomTotal = room ? room.price * safeNights : 0
  const taxes = Math.round(roomTotal * TAX_RATE)
  return {
    roomTotal,
    taxes,
    total: roomTotal + taxes,
  }
}

function pad(value) {
  return String(value).padStart(2, '0')
}

export function todayISO() {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function isValidMobile(value) {
  return /^[6-9]\d{9}$/.test(value)
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function isValidPincode(value) {
  return /^\d{6}$/.test(value)
}

export function generateBookingId() {
  const now = new Date()
  const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')
  return `JS-${datePart}-${randomPart}`
}

export function formatGuestBreakdown(guests) {
  const parts = [`${guests.adults} ${guests.adults === 1 ? 'Adult' : 'Adults'}`]
  if (guests.children > 0) {
    parts.push(`${guests.children} ${guests.children === 1 ? 'Child' : 'Children'}`)
  }
  return parts.join(', ')
}
