import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  Phone,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ADMIN_ROOMS,
  BOOKINGS_STORAGE_KEY,
  SAMPLE_BOOKINGS,
} from '../data/adminRooms'
import {
  computePricing,
  formatDisplayDate,
  formatGuestBreakdown,
  formatINR,
  generateBookingId,
  getNights,
  parseISODate,
  todayISO,
} from '../utils/booking'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_STYLE = {
  month: 'long',
  year: 'numeric',
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function shiftISO(iso, days) {
  const date = parseISODate(iso)
  if (!date) return iso
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function monthStartOf(iso) {
  return `${String(iso).slice(0, 7)}-01`
}

function readStoredBookings() {
  if (typeof window === 'undefined') return SAMPLE_BOOKINGS
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
    return SAMPLE_BOOKINGS
  } catch {
    return SAMPLE_BOOKINGS
  }
}

function writeStoredBookings(list) {
  try {
    window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

function getBookingRoomTypeId(booking) {
  return (
    booking?.stay?.room?.id ||
    booking?.stay?.roomId ||
    booking?.roomTypeId ||
    ''
  )
}

function getGuestName(booking) {
  const guest = booking?.guest || {}
  return (
    [guest.firstName, guest.lastName].filter(Boolean).join(' ').trim() ||
    'Guest'
  )
}

function ModalShell({ title, subtitle, onClose, children }) {
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071827]/55 p-3 backdrop-blur-sm sm:items-center"
    >
      <div className="max-h-[92dvh] w-full max-w-[470px] overflow-y-auto rounded-[22px] border border-white/30 bg-[#fbfaf7] shadow-[0_24px_60px_rgba(7,24,39,0.35)]">
        <div className="flex items-start justify-between gap-3 border-b border-[#0e283e]/8 bg-white px-4 py-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8f7443]">
              {subtitle}
            </p>
            <h2 className="mt-0.5 font-display text-[18px] font-semibold leading-tight text-ink">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted transition hover:bg-[#f3efe7] hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function FieldLabel({ children }) {
  return (
    <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.12em] text-ink-muted">
      {children}
    </span>
  )
}

const inputClass =
  'h-9 w-full rounded-xl border border-[#0e283e]/12 bg-white px-2.5 text-[11.5px] font-semibold text-ink outline-none transition placeholder:font-medium placeholder:text-ink-muted/55 focus:border-[#1a4468] focus:ring-2 focus:ring-[#1a4468]/10'

function NewBookingModal({ initialRoomId, initialDate, onClose, onSave, isRoomFree }) {
  const availableFirst =
    ADMIN_ROOMS.find((room) => isRoomFree(room.id, initialDate, shiftISO(initialDate, 1))) ||
    ADMIN_ROOMS[0]

  const [roomId, setRoomId] = useState(
    initialRoomId &&
      isRoomFree(initialRoomId, initialDate, shiftISO(initialDate, 1))
      ? initialRoomId
      : availableFirst.id,
  )
  const [checkIn, setCheckIn] = useState(initialDate)
  const [checkOut, setCheckOut] = useState(() => shiftISO(initialDate, 1))
  const [guestName, setGuestName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [adults, setAdults] = useState('2')
  const [children, setChildren] = useState('0')
  const [payment, setPayment] = useState('Pay at check-in')
  const [requests, setRequests] = useState('')
  const [error, setError] = useState('')

  const room = ADMIN_ROOMS.find((item) => item.id === roomId) || ADMIN_ROOMS[0]
  const nights = getNights(checkIn, checkOut)
  const pricing = computePricing(room, nights)
  const dateRangeValid = Boolean(checkIn && checkOut && checkOut > checkIn)
  const freeForRange = dateRangeValid && isRoomFree(roomId, checkIn, checkOut)

  const handleRoomChange = (value) => {
    setRoomId(value)
    setError('')
  }

  const handleCheckInChange = (value) => {
    setCheckIn(value)
    if (value && checkOut <= value) setCheckOut(shiftISO(value, 1))
    setError('')
  }

  const handleCheckOutChange = (value) => {
    setCheckOut(value)
    if (checkIn && value && value <= checkIn) setCheckIn(shiftISO(value, -1))
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmedName = guestName.trim()
    if (!trimmedName) {
      setError('Please enter the guest name.')
      return
    }
    if (!dateRangeValid) {
      setError('Check-out date must be after check-in date.')
      return
    }
    if (!freeForRange) {
      setError(`Room ${room.number} is already booked for these dates.`)
      return
    }
    const result = onSave({
      roomId,
      checkIn,
      checkOut,
      guestName: trimmedName,
      mobile,
      email,
      adults,
      children,
      payment,
      requests,
    })
    if (result) setError(result)
  }

  return (
    <ModalShell subtitle="Manual reservation" title="Mark room as booked" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 px-4 py-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label className="block">
            <FieldLabel>Room</FieldLabel>
            <select
              value={roomId}
              onChange={(event) => handleRoomChange(event.target.value)}
              className={`${inputClass} cursor-pointer`}
            >
              {ADMIN_ROOMS.map((item) => (
                <option key={item.id} value={item.id}>
                  Room {item.number} · {item.roomTypeName} · {formatINR(item.price)}/nt
                </option>
              ))}
            </select>
          </label>
          <div className="rounded-xl border border-[#0e283e]/10 bg-[#f3efe7] px-3 py-1.5">
            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-ink-muted">
              Room
            </p>
            <p className="font-display text-[18px] font-semibold leading-tight text-ink">
              {room.number}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <FieldLabel>Check-in</FieldLabel>
            <input
              type="date"
              value={checkIn}
              onChange={(event) => handleCheckInChange(event.target.value)}
              className={`${inputClass} [color-scheme:light]`}
            />
          </label>
          <label className="block">
            <FieldLabel>Check-out</FieldLabel>
            <input
              type="date"
              value={checkOut}
              min={checkIn ? shiftISO(checkIn, 1) : undefined}
              onChange={(event) => handleCheckOutChange(event.target.value)}
              className={`${inputClass} [color-scheme:light]`}
            />
          </label>
        </div>

        <label className="block">
          <FieldLabel>Guest name</FieldLabel>
          <input
            type="text"
            value={guestName}
            onChange={(event) => {
              setGuestName(event.target.value)
              setError('')
            }}
            placeholder="e.g. Aarav Sharma"
            autoFocus
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <FieldLabel>Phone</FieldLabel>
            <input
              type="tel"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
              placeholder="98765 43210"
              className={inputClass}
            />
          </label>
          <label className="block">
            <FieldLabel>Email</FieldLabel>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="guest@email.com"
              className={inputClass}
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <label className="block">
            <FieldLabel>Adults</FieldLabel>
            <select
              value={adults}
              onChange={(event) => setAdults(event.target.value)}
              className={`${inputClass} cursor-pointer`}
            >
              {[1, 2, 3, 4].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <FieldLabel>Children</FieldLabel>
            <select
              value={children}
              onChange={(event) => setChildren(event.target.value)}
              className={`${inputClass} cursor-pointer`}
            >
              {[0, 1, 2, 3].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <FieldLabel>Payment</FieldLabel>
            <select
              value={payment}
              onChange={(event) => setPayment(event.target.value)}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="Pay at check-in">At check-in</option>
              <option value="Pay online">Online</option>
            </select>
          </label>
        </div>

        <label className="block">
          <FieldLabel>Special requests (optional)</FieldLabel>
          <input
            type="text"
            value={requests}
            onChange={(event) => setRequests(event.target.value)}
            placeholder="Early check-in, extra pillow..."
            className={inputClass}
          />
        </label>

        <div className="rounded-xl border border-[#0e283e]/10 bg-white px-3 py-2.5">
          <div className="flex items-center justify-between gap-2 text-[10.5px] text-ink-muted">
            <span>
              {formatINR(room.price)} × {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
            <span>{formatINR(pricing.roomTotal)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-ink-muted">
            <span>Taxes (12%)</span>
            <span>{formatINR(pricing.taxes)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[#0e283e]/8 pt-1.5 text-[12px] font-bold text-ink">
            <span>Total</span>
            <span>{formatINR(pricing.total)}</span>
          </div>
        </div>

        {!freeForRange ? (
          <p className="rounded-xl border border-[#f2c5bf] bg-[#fdf1ef] px-3 py-2 text-[10.5px] font-semibold text-[#b9564d]">
            Room {room.number} is already booked for these dates. Pick another room or dates.
          </p>
        ) : null}

        {error ? (
          <p className="rounded-xl border border-[#f2c5bf] bg-[#fdf1ef] px-3 py-2 text-[10.5px] font-semibold text-[#b9564d]">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#0e283e]/12 bg-white px-3.5 text-[11.5px] font-semibold text-ink transition hover:bg-[#f3efe7]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!freeForRange || !dateRangeValid}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0e283e] px-4 text-[11.5px] font-semibold text-white transition hover:bg-[#173e5e] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirm booking
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

function BookingDetailModal({ room, booking, onClose, onCancel }) {
  const [confirming, setConfirming] = useState(false)

  if (!booking) return null

  const guest = booking.guest || {}
  const stay = booking.stay || {}
  const nights = getNights(stay.checkIn, stay.checkOut)

  return (
    <ModalShell
      subtitle="Reservation details"
      title={`Room ${room.number}`}
      onClose={onClose}
    >
      <div className="space-y-3 px-4 py-4">
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#0e283e]/10 bg-white p-3">
          <div className="min-w-0">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#8f7443]">
              Guest
            </p>
            <p className="mt-0.5 truncate font-display text-[18px] font-semibold leading-tight text-ink">
              {getGuestName(booking)}
            </p>
            <p className="mt-0.5 text-[10px] text-ink-muted">
              {formatGuestBreakdown(stay.guests || { adults: 1, children: 0 })}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#efc4be] bg-[#fdf1ef] px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#b9564d]">
            Booked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-[#0e283e]/10 bg-white px-3 py-2">
            <p className="flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
              <CalendarDays className="h-3 w-3 text-[#8f7443]" /> Check-in
            </p>
            <p className="mt-1 text-[11.5px] font-bold text-ink">
              {formatDisplayDate(stay.checkIn)}
            </p>
          </div>
          <div className="rounded-xl border border-[#0e283e]/10 bg-white px-3 py-2">
            <p className="flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
              <Clock className="h-3 w-3 text-[#8f7443]" /> Check-out
            </p>
            <p className="mt-1 text-[11.5px] font-bold text-ink">
              {formatDisplayDate(stay.checkOut)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl border border-[#0e283e]/10 bg-white px-3 py-2.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-muted">Booking ID</span>
            <span className="font-mono text-[10px] font-semibold text-ink">
              {booking.id || '—'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-muted">Stay</span>
            <span className="font-semibold text-ink">
              {nights} {nights === 1 ? 'night' : 'nights'} · {room.roomTypeName}
            </span>
          </div>
          {booking.mobile ? (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-ink-muted">
                <Phone className="h-3 w-3" /> Phone
              </span>
              <span className="font-semibold text-ink">{booking.mobile}</span>
            </div>
          ) : null}
          {guest.email ? (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1 text-ink-muted">
                <Mail className="h-3 w-3" /> Email
              </span>
              <span className="truncate font-semibold text-ink">{guest.email}</span>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-muted">Payment</span>
            <span className="font-semibold text-ink">{booking.payment || '—'}</span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[#0e283e]/8 pt-1.5">
            <span className="text-ink-muted">Total</span>
            <span className="font-bold text-ink">
              {formatINR(booking.pricing?.total || 0)}
            </span>
          </div>
        </div>

        {guest.requests ? (
          <p className="rounded-xl border border-[#ecd3a0] bg-[#fdf3df] px-3 py-2 text-[10.5px] text-[#7a5312]">
            <span className="font-bold">Request:</span> {guest.requests}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onCancel(booking.id)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#b9564d] px-3.5 text-[11.5px] font-semibold text-white transition hover:bg-[#9f443c]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Confirm cancel
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#0e283e]/12 bg-white px-3 text-[11.5px] font-semibold text-ink transition hover:bg-[#f3efe7]"
              >
                Keep booking
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#f2c5bf] bg-[#fdf1ef] px-3.5 text-[11.5px] font-semibold text-[#b9564d] transition hover:bg-[#fbe6e3]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Cancel booking
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-[#0e283e]/12 bg-white px-3.5 text-[11.5px] font-semibold text-ink transition hover:bg-[#f3efe7]"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

export default function BookingCalendarWorkspace() {
  const [bookings, setBookings] = useState(readStoredBookings)
  const [selectedDate, setSelectedDate] = useState(() => todayISO())
  const [monthCursor, setMonthCursor] = useState(() => monthStartOf(todayISO()))
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === BOOKINGS_STORAGE_KEY) {
        setBookings(readStoredBookings())
      }
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('focus', handleStorage)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('focus', handleStorage)
    }
  }, [])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const assignedByRoom = useMemo(() => {
    const assignments = new Map(ADMIN_ROOMS.map((room) => [room.id, []]))
    const validBookings = bookings
      .filter(
        (booking) =>
          booking?.stay?.checkIn &&
          booking?.stay?.checkOut &&
          booking.stay.checkOut > booking.stay.checkIn,
      )
      .sort(
        (a, b) =>
          String(a.stay.checkIn).localeCompare(String(b.stay.checkIn)) ||
          String(a.createdAt || '').localeCompare(String(b.createdAt || '')),
      )

    validBookings.forEach((booking) => {
      const typeId = getBookingRoomTypeId(booking)
      const candidates = ADMIN_ROOMS.filter(
        (room) => room.roomTypeId === typeId,
      )
      if (candidates.length === 0) return

      const target =
        candidates.find((room) => {
          const existing = assignments.get(room.id) || []
          return !existing.some(
            (item) =>
              item.stay.checkIn < booking.stay.checkOut &&
              item.stay.checkOut > booking.stay.checkIn,
          )
        }) || candidates[0]

      assignments.get(target.id).push(booking)
    })

    return assignments
  }, [bookings])

  const isRoomFree = useCallback(
    (roomId, checkIn, checkOut) => {
      if (!checkIn || !checkOut || checkOut <= checkIn) return false
      const roomBookings = assignedByRoom.get(roomId) || []
      return !roomBookings.some(
        (booking) =>
          booking.stay.checkIn < checkOut && booking.stay.checkOut > checkIn,
      )
    },
    [assignedByRoom],
  )

  const monthKey = monthCursor.slice(0, 7)
  const monthDate = parseISODate(monthCursor)
  const monthLabel = monthDate
    ? monthDate.toLocaleDateString('en-IN', MONTH_STYLE)
    : monthCursor

  const gridDays = useMemo(() => {
    const startDate = parseISODate(monthCursor)
    if (!startDate) return []
    const year = startDate.getFullYear()
    const month = startDate.getMonth()
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7
    const gridStart = shiftISO(`${year}-${pad(month + 1)}-01`, -firstWeekday)
    return Array.from({ length: totalCells }, (_, index) =>
      shiftISO(gridStart, index),
    )
  }, [monthCursor])

  const dayStatuses = useMemo(() => {
    const map = new Map()
    gridDays.forEach((date) => {
      const rooms = ADMIN_ROOMS.map((room) => {
        const bookings = (assignedByRoom.get(room.id) || []).filter(
          (booking) =>
            booking?.stay?.checkIn <= date && booking?.stay?.checkOut > date,
        )
        return { room, bookings }
      })
      map.set(date, {
        rooms,
        bookedCount: rooms.filter((item) => item.bookings.length > 0).length,
      })
    })
    return map
  }, [gridDays, assignedByRoom])

  const selectedRooms = useMemo(() => {
    return ADMIN_ROOMS.map((room) => {
      const bookings = (assignedByRoom.get(room.id) || []).filter(
        (booking) =>
          booking?.stay?.checkIn <= selectedDate &&
          booking?.stay?.checkOut > selectedDate,
      )
      return { room, bookings }
    })
  }, [assignedByRoom, selectedDate])

  const today = todayISO()

  const handleSelectDate = (date) => {
    setSelectedDate(date)
  }

  const handleAddOnDate = (date) => {
    setSelectedDate(date)
    setModal({ type: 'book', roomId: null, date })
  }

  const shiftMonth = (amount) => {
    const base = parseISODate(monthCursor)
    if (!base) return
    const next = new Date(base.getFullYear(), base.getMonth() + amount, 1)
    const iso = `${next.getFullYear()}-${pad(next.getMonth() + 1)}-01`
    setMonthCursor(iso)
    setSelectedDate(iso)
  }

  const handleSaveBooking = (draft) => {
    const room = ADMIN_ROOMS.find((item) => item.id === draft.roomId)
    if (!room) return 'Select a valid room.'
    if (!isRoomFree(draft.roomId, draft.checkIn, draft.checkOut)) {
      return `Room ${room.number} is already booked for these dates.`
    }

    const nameParts = draft.guestName.trim().split(/\s+/)
    const firstName = nameParts[0] || 'Guest'
    const lastName = nameParts.slice(1).join(' ')
    const nights = getNights(draft.checkIn, draft.checkOut)
    const pricing = computePricing(room, nights)

    const newBooking = {
      id: generateBookingId(),
      mobile: draft.mobile.trim(),
      payment: draft.payment,
      createdAt: new Date().toISOString(),
      manual: true,
      guest: {
        firstName,
        lastName,
        email: draft.email.trim(),
        address: '',
        arrivalTime: '2:00 PM',
        requests: draft.requests.trim(),
      },
      stay: {
        room: {
          id: room.roomTypeId,
          name: room.roomTypeName,
          price: room.price,
        },
        roomId: room.roomTypeId,
        checkIn: draft.checkIn,
        checkOut: draft.checkOut,
        guests: {
          adults: Number(draft.adults) || 1,
          children: Number(draft.children) || 0,
        },
      },
      pricing,
    }

    const next = [...bookings, newBooking]
    writeStoredBookings(next)
    setBookings(next)
    setSelectedDate(draft.checkIn)
    setMonthCursor(monthStartOf(draft.checkIn))
    setModal(null)
    setNotice(
      `Room ${room.number} marked booked for ${formatDisplayDate(draft.checkIn)} – ${formatDisplayDate(draft.checkOut)}.`,
    )
    return null
  }

  const handleCancelBooking = (bookingId) => {
    const next = bookings.filter((booking) => booking.id !== bookingId)
    writeStoredBookings(next)
    setBookings(next)
    setModal(null)
    setNotice('Booking cancelled and room released.')
  }

  return (
    <section className="mt-3 space-y-3">
      <div className="rounded-[18px] border border-[#0e283e]/8 bg-white px-3 py-2.5 shadow-[0_5px_14px_rgba(14,40,62,0.04)]">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
              Booking calendar
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-ink-muted/40 sm:block" />
            <p className="text-[10.5px] text-ink-muted">
              Select a date to see rooms, or tap + on any date to book.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setModal({ type: 'book', roomId: null, date: selectedDate })
              }
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0e283e] px-3.5 text-[11.5px] font-semibold text-white transition hover:bg-[#173e5e]"
            >
              <Plus className="h-3.5 w-3.5" />
              New booking
            </button>
          </div>
        </div>
      </div>

      {notice ? (
        <p className="rounded-xl border border-[#b9dfc7] bg-[#eaf7ee] px-3 py-2 text-[11px] font-semibold text-[#1f6b48]">
          {notice}
        </p>
      ) : null}

      <div className="rounded-[20px] border border-[#0e283e]/8 bg-white p-2 shadow-[0_8px_24px_rgba(14,40,62,0.05)] sm:p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              title="Previous month"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/12 bg-[#fbfaf7] text-ink-muted transition hover:border-[#0e283e]/25 hover:bg-white hover:text-ink"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <p className="min-w-[118px] text-center font-display text-[15px] font-semibold text-ink">
              {monthLabel}
            </p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              title="Next month"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/12 bg-[#fbfaf7] text-ink-muted transition hover:border-[#0e283e]/25 hover:bg-white hover:text-ink"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[8.5px] font-semibold text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9fd0b3]" /> Free
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c96d64]" /> Booked
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#0e283e]/15 bg-white text-[#1a4468]">
                <Plus className="h-2 w-2" strokeWidth={2.4} />
              </span>
              Add booking
            </span>
          </div>
        </div>

        <div className="no-scrollbar overflow-x-auto">
          <div className="mx-auto w-full max-w-[680px] overflow-hidden rounded-[14px] border border-[#0e283e]/8 bg-[#0e283e]/8 shadow-[0_2px_10px_rgba(14,40,62,0.05)]">
            <div className="grid grid-cols-7 gap-px bg-[#0e283e]/8">
              {WEEKDAYS.map((day) => (
                <p
                  key={day}
                  className="bg-[#fbf9f5] py-1 text-center text-[7.5px] font-bold uppercase tracking-[0.08em] text-[#8f7443] sm:py-1.5 sm:text-[8.5px] sm:tracking-[0.12em]"
                >
                  {day}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-[#0e283e]/8">
              {gridDays.map((date) => {
                const inMonth = date.slice(0, 7) === monthKey
                const isToday = date === today
                const isSelected = date === selectedDate
                const info = dayStatuses.get(date) || {
                  rooms: [],
                  bookedCount: 0,
                }
                const bookedCount = info.bookedCount

                return (
                  <div
                    key={date}
                    className={`relative min-h-[54px] transition-colors sm:min-h-[58px] ${
                      isSelected
                        ? 'bg-[#e8f1fa]'
                        : isToday
                          ? 'bg-[#fffbf2] hover:bg-[#fdf5e6]'
                          : inMonth
                            ? 'bg-white hover:bg-[#f7f3ea]'
                            : 'bg-[#fbf9f5] hover:bg-[#f6f2ea]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectDate(date)}
                      aria-label={`Select ${formatDisplayDate(date, {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}, ${bookedCount} of ${ADMIN_ROOMS.length} rooms booked`}
                      aria-pressed={isSelected}
                      className={`flex h-full min-h-[54px] w-full cursor-pointer flex-col rounded-none p-1 text-left focus-visible:outline-none sm:min-h-[58px] sm:p-1.5 ${
                        isSelected ? 'ring-1 ring-inset ring-[#1a4468]/35' : ''
                      }`}
                    >
                      <span className="flex items-center">
                        <span
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-full text-[9px] font-bold transition sm:h-5 sm:w-5 sm:text-[10.5px] ${
                            isSelected
                              ? 'bg-[#0e283e] text-white shadow-sm'
                              : isToday
                                ? 'bg-[#e8ce9c] text-[#102c44]'
                                : inMonth
                                  ? 'text-ink'
                                  : 'text-ink-muted/55'
                          }`}
                        >
                          {Number(date.slice(8, 10))}
                        </span>
                      </span>

                      <div className="mt-auto flex flex-col items-center gap-1 pt-1">
                        <div className="flex items-center justify-center gap-[3px]">
                          {info.rooms.map(({ room, bookings: roomBookings }) => {
                            const isBooked = roomBookings.length > 0
                            return (
                              <span
                                key={room.id}
                                title={`Room ${room.number} · ${
                                  isBooked ? 'Booked' : 'Free'
                                }`}
                                className={`h-1.5 w-1.5 rounded-full transition sm:h-[7px] sm:w-[7px] ${
                                  isBooked ? 'bg-[#c96d64]' : 'bg-[#c9e6d3]'
                                }`}
                              />
                            )
                          })}
                        </div>
                        <span
                          className={`text-[7.5px] font-bold leading-none sm:text-[8px] ${
                            bookedCount === 0
                              ? 'text-[#2e7d5b]'
                              : bookedCount === ADMIN_ROOMS.length
                                ? 'text-[#b9564d]'
                                : 'text-ink-muted'
                          }`}
                        >
                          {bookedCount === 0
                            ? 'Free'
                            : bookedCount === ADMIN_ROOMS.length
                              ? 'Full'
                              : `${bookedCount}/${ADMIN_ROOMS.length}`}
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        handleAddOnDate(date)
                      }}
                      aria-label={`Add booking on ${formatDisplayDate(date, {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}`}
                      title="Add booking on this date"
                      className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white/95 text-[#1a4468] shadow-sm transition hover:border-[#0e283e] hover:bg-[#0e283e] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a4468]/30 sm:right-1 sm:top-1 sm:h-5 sm:w-5"
                    >
                      <Plus className="h-2 w-2 sm:h-2.5 sm:w-2.5" strokeWidth={2.4} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[20px] border border-[#0e283e]/8 bg-white shadow-[0_8px_24px_rgba(14,40,62,0.05)]">
        <div className="grid grid-cols-2 gap-2 p-2 sm:gap-2.5 sm:p-2.5 xl:grid-cols-3 2xl:grid-cols-5">
          {selectedRooms.map(({ room, bookings: roomBookings }) => {
            const booking = roomBookings[0] || null
            const isBooked = Boolean(booking)
            return (
              <button
                key={room.id}
                type="button"
                onClick={() =>
                  isBooked
                    ? setModal({
                        type: 'view',
                        roomId: room.id,
                        bookingId: booking.id,
                      })
                    : setModal({ type: 'book', roomId: room.id, date: selectedDate })
                }
                className={`group flex flex-col overflow-hidden rounded-[16px] border-2 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a4468] focus-visible:ring-offset-2 ${
                  isBooked
                    ? 'border-[#efc4be] bg-[#fdf6f4] hover:border-[#dca59e]'
                    : 'border-[#bfe2ca] bg-[#f4fbf6] hover:border-[#79b996]'
                }`}
              >
                <div className="relative h-[68px] w-full overflow-hidden bg-[#0e283e] sm:h-[76px]">
                  {room.image ? (
                    <img
                      src={room.image}
                      alt={room.alt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#071827]/85 via-[#071827]/20 to-transparent"
                  />
                  <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-baseline gap-1 rounded-lg border border-white/15 bg-black/35 px-1.5 py-0.5 backdrop-blur-md">
                      <span className="text-[7px] font-bold uppercase tracking-[0.12em] text-white/65">
                        Room
                      </span>
                      <span className="font-display text-[13px] font-semibold leading-none text-white">
                        {room.number}
                      </span>
                    </span>
                    <span
                      className={`rounded-full border px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.06em] sm:px-2 sm:text-[8px] sm:tracking-[0.1em] ${
                        isBooked
                          ? 'border-[#efc4be]/80 bg-[#fdf1ef] text-[#b9564d]'
                          : 'border-[#b9dfc7]/80 bg-[#eaf7ee] text-[#1f6b48]'
                      }`}
                    >
                      {isBooked ? (
                        <>
                          <span className="sm:hidden">
                            {booking.stay.checkIn === selectedDate
                              ? 'Arriving'
                              : 'Staying'}
                          </span>
                          <span className="hidden sm:inline">
                            {booking.stay.checkIn === selectedDate
                              ? 'Booked · arriving'
                              : 'Booked · staying'}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="sm:hidden">Free</span>
                          <span className="hidden sm:inline">Free · no booking</span>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="absolute inset-x-2 bottom-1.5 flex items-center justify-between gap-2">
                    <p className="truncate text-[10px] font-bold text-white drop-shadow-sm">
                      {room.roomTypeName}
                    </p>
                    <p className="shrink-0 text-[9px] font-bold text-[#e8ce9c]">
                      {formatINR(room.price)}
                      <span className="text-[7px] font-medium text-white/65">/nt</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-2 sm:p-2.5">
                  {isBooked ? (
                    <>
                      <p className="truncate text-[11px] font-bold text-ink">
                        {getGuestName(booking)}
                      </p>
                      <p className="mt-0.5 truncate text-[8.5px] font-semibold text-[#b9564d]">
                        {booking.stay.checkIn === selectedDate
                          ? 'Check-in day · not occupied yet'
                          : 'Guest staying · occupied'}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-ink-muted">
                        <CalendarDays className="h-2.5 w-2.5 shrink-0" />
                        {formatDisplayDate(booking.stay.checkIn)} –{' '}
                        {formatDisplayDate(booking.stay.checkOut)}
                      </p>
                      <p className="mt-0.5 truncate text-[9px] text-ink-muted">
                        {formatGuestBreakdown(
                          booking.stay.guests || { adults: 1, children: 0 },
                        )}{' '}
                        · {formatINR(booking.pricing?.total || 0)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="flex items-center gap-1 truncate text-[10.5px] font-bold text-[#1f6b48]">
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        Free on this date
                      </p>
                      <p className="mt-0.5 truncate text-[9px] text-ink-muted">
                        {room.bed} · {room.guests}
                      </p>
                      <p className="mt-0.5 text-[8.5px] font-semibold text-[#1f6b48]">
                        No booking for this night
                      </p>
                    </>
                  )}

                  <div className="mt-auto flex items-center justify-end pt-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[9px] font-bold ${
                        isBooked ? 'text-[#9f443c]' : 'text-[#1a4468]'
                      }`}
                    >
                      {isBooked ? 'View booking' : 'Mark booked'}
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {modal?.type === 'book' ? (
        <NewBookingModal
          key={`${modal.roomId || 'any'}-${modal.date}`}
          initialRoomId={modal.roomId}
          initialDate={modal.date || selectedDate}
          onClose={() => setModal(null)}
          onSave={handleSaveBooking}
          isRoomFree={isRoomFree}
        />
      ) : null}

      {modal?.type === 'view'
        ? (() => {
            const room = ADMIN_ROOMS.find((item) => item.id === modal.roomId)
            const booking = bookings.find((item) => item.id === modal.bookingId)
            if (!room || !booking) return null
            return (
              <BookingDetailModal
                room={room}
                booking={booking}
                onClose={() => setModal(null)}
                onCancel={handleCancelBooking}
              />
            )
          })()
        : null}
    </section>
  )
}
