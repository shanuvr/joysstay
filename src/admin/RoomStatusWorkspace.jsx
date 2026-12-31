import {
  BedDouble,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  DoorOpen,
  LogIn,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { JoysStayLogo } from '../components/hero/Icons'
import { LobbyIllustration } from './BookingsWorkspace'
import {
  ADMIN_ROOMS,
  BOOKINGS_STORAGE_KEY,
  SAMPLE_BOOKINGS,
} from '../data/adminRooms'
import {
  formatDisplayDate,
  formatGuestBreakdown,
  formatINR,
  formatLongDate,
  getNights,
  todayISO,
} from '../utils/booking'

const STATUS_META = {
  occupied: {
    label: 'Occupied',
    shortLabel: 'Occupied',
    hint: 'Guest is currently in-house',
    shortHint: 'In-house now',
    Icon: UserCheck,
    border: 'border-[#e3a49e]',
    card: 'bg-gradient-to-b from-[#fff9f8] via-[#fdf4f2] to-[#fbe9e6] shadow-[0_8px_20px_rgba(180,35,24,0.1)]',
    glow: 'bg-[#f04438]/18',
    pill: 'border-[#f2c1bc] bg-[#fdebe9] text-[#b42318]',
    dot: 'bg-[#d92d20]',
    accent: 'text-[#b42318]',
    soft: 'border-[#f2c1bc] bg-[#fef6f5]',
  },
  arriving: {
    label: 'Arriving today',
    shortLabel: 'Arriving',
    hint: 'Booked today · not checked in yet',
    shortHint: 'Booked · arriving',
    Icon: LogIn,
    border: 'border-[#bfd5e8]',
    card: 'bg-gradient-to-b from-[#f7fbff] via-[#f0f6fc] to-[#e6f0f9] shadow-[0_8px_20px_rgba(47,111,159,0.1)]',
    glow: 'bg-[#2f6f9f]/18',
    pill: 'border-[#bfd5e8] bg-[#edf5fb] text-[#1d4e74]',
    dot: 'bg-[#2f6f9f]',
    accent: 'text-[#1d4e74]',
    soft: 'border-[#cfe0ef] bg-[#f4f9fd]',
  },
  departing: {
    label: 'Checkout due',
    shortLabel: 'Checkout',
    hint: 'Guest checkout due by 11 AM',
    shortHint: 'Checkout today',
    Icon: LogOut,
    border: 'border-[#efd4a3]',
    card: 'bg-gradient-to-b from-[#fffdf8] via-[#fdf8ec] to-[#f8efd8] shadow-[0_8px_20px_rgba(200,134,26,0.1)]',
    glow: 'bg-[#c8861a]/18',
    pill: 'border-[#f0dcb4] bg-[#fdf8ec] text-[#9a6515]',
    dot: 'bg-[#c8861a]',
    accent: 'text-[#9a6515]',
    soft: 'border-[#f0dcb4] bg-[#fffaf1]',
  },
  available: {
    label: 'Available',
    shortLabel: 'Available',
    hint: 'Free today · no guest tonight',
    shortHint: 'Free today',
    Icon: CheckCircle2,
    border: 'border-[#9fd0b3]',
    card: 'bg-gradient-to-b from-[#f7fdf9] via-[#eff9f2] to-[#e4f3e9] shadow-[0_8px_20px_rgba(47,125,91,0.1)]',
    glow: 'bg-[#2e7d5b]/18',
    pill: 'border-[#b9dfc7] bg-[#eaf7ee] text-[#1f6b48]',
    dot: 'bg-[#2e7d5b]',
    accent: 'text-[#1f6b48]',
    soft: 'border-[#cde8d6] bg-[#f2faf5]',
  },
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parseISODateSafe(iso) {
  if (!iso) return null
  const [year, month, day] = String(iso).split('-').map(Number)
  if (!year || !month || !day) return null
  const date = new Date(year, month - 1, day)
  if (Number.isNaN(date.getTime())) return null
  return date
}

function stayStart(booking) {
  const date = parseISODateSafe(booking?.stay?.checkIn)
  if (!date) return null
  date.setHours(14, 0, 0, 0)
  return date
}

function stayEnd(booking) {
  const date = parseISODateSafe(booking?.stay?.checkOut)
  if (!date) return null
  date.setHours(11, 0, 0, 0)
  return date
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
    [guest.firstName, guest.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Guest'
  )
}

function getInitials(name) {
  return (
    String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'G'
  )
}

function formatBookedOn(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatTime(value, fallback) {
  if (!value) return fallback
  return value
}

function assignBookingsToRooms(bookings) {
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
}

function resolveRoomState({ roomBookings, now, today }) {
  const active = roomBookings.find((booking) => {
    const start = stayStart(booking)
    const end = stayEnd(booking)
    return start && end && start <= now && now < end
  })

  if (active) {
    return {
      status: 'occupied',
      currentBooking: active,
      todayArrival: null,
      todayDeparture: null,
      nextBooking: null,
    }
  }

  const departing = roomBookings.find((booking) => {
    if (booking?.stay?.checkOut !== today) return false
    const end = stayEnd(booking)
    const start = stayStart(booking)
    return start && end && start <= now && end <= now
  })

  const arriving = roomBookings.find((booking) => {
    if (booking?.stay?.checkIn !== today) return false
    const start = stayStart(booking)
    return start && now < start
  })

  const nextBooking =
    roomBookings
      .filter((booking) => {
        if (booking === arriving) return false
        const start = stayStart(booking)
        return start && start > now
      })
      .sort((a, b) => stayStart(a) - stayStart(b))[0] || null

  if (departing) {
    return {
      status: 'departing',
      currentBooking: departing,
      todayArrival: arriving || null,
      todayDeparture: departing,
      nextBooking: arriving || nextBooking,
    }
  }

  if (arriving) {
    return {
      status: 'arriving',
      currentBooking: null,
      todayArrival: arriving,
      todayDeparture: null,
      nextBooking: arriving,
    }
  }

  return {
    status: 'available',
    currentBooking: null,
    todayArrival: null,
    todayDeparture: null,
    nextBooking,
  }
}

function StatusPill({ status, size = 'md' }) {
  const meta = STATUS_META[status] || STATUS_META.available
  const sizing =
    size === 'sm'
      ? 'px-2 py-0.5 text-[8.5px] tracking-[0.1em] gap-1'
      : 'px-2.5 py-1 text-[9.5px] tracking-[0.1em] gap-1.5'

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border font-bold uppercase ${meta.pill} ${sizing}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      <span className="sm:hidden">{meta.shortLabel || meta.label}</span>
      <span className="hidden sm:inline">{meta.label}</span>
    </span>
  )
}

function Panel({ title, description, action, children, className = '' }) {
  return (
    <section
      className={`rounded-[20px] border border-[#0e283e]/8 bg-white p-3.5 shadow-[0_5px_14px_rgba(14,40,62,0.04)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          {title && (
            <h2 className="font-display text-[17px] font-semibold leading-tight text-ink sm:text-[18px]">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-0.5 text-[10.5px] text-ink-muted">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function LobbyStatusTile() {
  return (
    <div className="flex min-h-[190px] flex-col overflow-hidden rounded-[16px] border border-[#0e283e]/10 bg-gradient-to-b from-[#f6f1e8] via-[#f2ece2] to-[#e9e1d4] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] sm:min-h-[228px] sm:p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#0e283e]/10 bg-white/80 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-muted">
          Common area
        </span>
        <span className="text-[8px] font-medium text-ink-muted">Entrance</span>
      </div>
      <div className="flex flex-1 items-center justify-center py-2">
        <div className="w-[78%] max-w-[170px]">
          <LobbyIllustration />
        </div>
      </div>
      <div className="rounded-xl border border-[#0e283e]/8 bg-white/65 px-2.5 py-2">
        <p className="text-[10.5px] font-bold leading-tight text-ink">
          Main Entrance &amp; Lounge
        </p>
        <p className="mt-0.5 text-[9px] text-ink-muted">
          Reception · Check-in desk · 2:00 PM onward
        </p>
      </div>
    </div>
  )
}

function RoomStatusCard({ room, onSelect }) {
  const meta = STATUS_META[room.status] || STATUS_META.available
  const Icon = meta.Icon
  const booking = room.currentBooking || room.todayArrival
  const guestName = booking ? getGuestName(booking) : null
  const hint =
    room.status === 'available' && room.nextBooking
      ? 'Free today · booked ahead'
      : meta.hint

  return (
    <button
      type="button"
      onClick={() => onSelect(room.id)}
      aria-label={`Room ${room.number}, ${room.roomTypeName}, ${meta.label}`}
      className={`group relative flex w-full flex-col overflow-hidden rounded-[16px] border-2 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1a4468] focus-visible:ring-offset-2 ${meta.border} ${meta.card}`}
    >
      <div className="relative h-[90px] w-full shrink-0 overflow-hidden bg-[#0e283e] sm:h-[112px]">
        {room.image ? (
          <img
            src={room.image}
            alt={room.alt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071827]/85 via-[#071827]/25 to-[#071827]/10"
        />

        <div className="absolute inset-x-1.5 top-1.5 flex items-center justify-between gap-1 sm:inset-x-2.5 sm:top-2.5 sm:gap-2">
          <span className="inline-flex shrink-0 items-baseline gap-1 rounded-md border border-white/15 bg-black/35 px-1.5 py-0.5 backdrop-blur-md sm:rounded-lg sm:px-2 sm:py-1">
            <span className="hidden text-[7.5px] font-bold uppercase tracking-[0.14em] text-white/65 sm:inline">
              Room
            </span>
            <span className="font-display text-[12px] font-semibold leading-none text-white sm:text-[15px]">
              {room.number}
            </span>
          </span>
          <StatusPill status={room.status} size="sm" />
        </div>

        <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-1 sm:inset-x-2.5 sm:bottom-2 sm:gap-2">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold leading-tight text-white drop-shadow-sm sm:text-[11.5px]">
              {room.roomTypeName}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[8.5px] font-medium text-white/75">
              <BedDouble className="h-2.5 w-2.5 shrink-0" />
              {room.bed} · {room.guests}
            </p>
          </div>
          <span className="shrink-0 rounded-md border border-[#e8ce9c]/25 bg-black/35 px-1 py-0.5 text-[8px] font-bold text-[#e8ce9c] backdrop-blur-md tabular-nums sm:px-1.5 sm:py-1 sm:text-[9px]">
            {formatINR(room.price)}<span className="text-[7.5px] font-medium text-white/60">/nt</span>
          </span>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col p-2 sm:p-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className={`inline-flex min-w-0 items-center gap-1 text-[8.5px] font-bold sm:text-[9px] ${meta.accent}`}>
            <Icon className="h-3 w-3 shrink-0" strokeWidth={2} />
            <span className="truncate sm:hidden">
              {room.status === 'available' && room.nextBooking
                ? 'Free · booked ahead'
                : meta.shortHint || meta.label}
            </span>
            <span className="hidden truncate sm:inline">{hint}</span>
          </p>
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
        </div>

        <div
          className={`mt-1.5 rounded-xl border bg-white/75 px-2 py-1.5 sm:mt-2 sm:px-2.5 sm:py-2 ${meta.soft}`}
        >
          {room.status === 'occupied' && booking ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-[10.5px] font-bold text-ink">
                  {guestName}
                </p>
                <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[8px] font-bold text-ink-muted">
                  {formatGuestBreakdown(
                    booking.stay?.guests || { adults: 1, children: 0 },
                  )}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 truncate text-[9px] text-ink-muted">
                <CalendarDays className="h-2.5 w-2.5 shrink-0" />
                {formatDisplayDate(booking.stay?.checkIn)} –{' '}
                {formatDisplayDate(booking.stay?.checkOut)} ·{' '}
                {getNights(todayISO(), booking.stay?.checkOut) || 1}{' '}
                {(getNights(todayISO(), booking.stay?.checkOut) || 1) === 1
                  ? 'night'
                  : 'nights'}{' '}
                left
              </p>
            </>
          ) : room.status === 'arriving' && booking ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-[10.5px] font-bold text-ink">
                  {guestName}
                </p>
                <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[8px] font-bold text-[#1d4e74]">
                  Not checked in
                </span>
              </div>
              <p className="mt-1 truncate text-[9px] text-ink-muted">
                {formatDisplayDate(booking.stay?.checkIn)} –{' '}
                {formatDisplayDate(booking.stay?.checkOut)}
              </p>
            </>
          ) : room.status === 'departing' && room.todayDeparture ? (
            <>
              <p className="truncate text-[10.5px] font-bold text-ink">
                {getGuestName(room.todayDeparture)}
              </p>
              <p className="mt-1 flex items-center gap-1 truncate text-[9px] text-ink-muted">
                <Clock className="h-2.5 w-2.5 shrink-0" />
                Check-out by 11 AM
                {room.todayArrival
                  ? ` · next: ${getGuestName(room.todayArrival)}`
                  : ''}
              </p>
            </>
          ) : (
            <>
              <p className="truncate text-[10.5px] font-bold text-[#1f6b48]">
                Free today
              </p>
              <p className="mt-1 flex items-center gap-1 truncate text-[9px] text-ink-muted">
                {room.nextBooking ? (
                  <>
                    <CalendarCheck className="h-2.5 w-2.5 shrink-0 text-[#1d4e74]" />
                    Next booked: {getGuestName(room.nextBooking)} ·{' '}
                    {formatDisplayDate(room.nextBooking.stay?.checkIn)}
                  </>
                ) : (
                  'No upcoming booking'
                )}
              </p>
            </>
          )}
        </div>

        <div className="mt-auto flex items-center justify-end pt-2">
          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#1a4468]">
            View details
            <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </button>
  )
}

function MovementRow({ booking, roomNumber, type }) {
  const name = getGuestName(booking)
  const isArrival = type === 'arrival'
  const Icon = isArrival ? LogIn : LogOut
  return (
    <div className="flex items-center gap-2 py-1.5">
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[9px] font-bold ${
          isArrival
            ? 'bg-[#edf5fb] text-[#1d4e74]'
            : 'bg-[#fdf8ec] text-[#9a6515]'
        }`}
      >
        {getInitials(name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10.5px] font-bold leading-tight text-ink">
          {name}
        </p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-ink-muted">
          <Icon className="h-2.5 w-2.5 shrink-0" />
          Room {roomNumber} · {isArrival ? '2:00 PM' : '11:00 AM'}
        </p>
      </div>
      <span className="shrink-0 rounded-md bg-[#f7f4ee] px-1.5 py-0.5 text-[8.5px] font-semibold text-ink-muted tabular-nums">
        {formatDisplayDate(isArrival ? booking.stay?.checkIn : booking.stay?.checkOut)}
      </span>
    </div>
  )
}

function InfoLine({ icon: Icon, label, value, valueClass = 'text-ink' }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="flex shrink-0 items-center gap-1.5 text-[9.5px] font-semibold text-ink-muted">
        <Icon className="h-3 w-3 text-[#8f7443]" />
        {label}
      </span>
      <span className={`min-w-0 truncate text-right text-[10.5px] font-semibold ${valueClass}`}>
        {value}
      </span>
    </div>
  )
}

function RoomStatusDrawer({ room, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  if (!room) return null
  const meta = STATUS_META[room.status] || STATUS_META.available
  const Icon = meta.Icon
  const booking = room.currentBooking || room.todayArrival
  const guest = booking?.guest || {}
  const stay = booking?.stay || {}
  const pricing = booking?.pricing || { roomTotal: 0, taxes: 0, total: 0 }
  const guestName = booking ? getGuestName(booking) : ''
  const nights = booking ? getNights(stay.checkIn, stay.checkOut) : 0
  const isOccupied = room.status === 'occupied'
  const isDeparting = room.status === 'departing'
  const nightsLeft = Math.max(1, getNights(todayISO(), stay.checkOut))

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-status-title"
    >
      <button
        type="button"
        aria-label="Close room status"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#071827]/60 backdrop-blur-[3px]"
      />
      <aside className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-[#f4f0e8] shadow-[-24px_0_70px_rgba(4,16,28,0.38)]">
        {/* Compact hero */}
        <div className="relative h-[148px] shrink-0 overflow-hidden bg-[#0e283e]">
          {room.image ? (
            <img
              src={room.image}
              alt={room.alt}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#071827] via-[#071827]/55 to-[#071827]/10"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-10 font-display text-[64px] font-semibold leading-none text-white/10"
          >
            {room.number}
          </span>

          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 px-3.5 py-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-white/85 backdrop-blur-md">
              <JoysStayLogo className="h-3 w-3.5 text-[#e8ce9c]" />
              JoysStay House
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close room status"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition hover:bg-white hover:text-[#0e283e]"
            >
              <X className="h-[16px] w-[16px]" />
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-3.5 pb-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="room-status-title"
                  className="font-display text-[23px] font-semibold leading-none text-white"
                >
                  Room {room.number}
                </h2>
                <StatusPill status={room.status} size="sm" />
              </div>
              <p className="mt-1 truncate text-[10.5px] font-medium text-white/75">
                {room.roomTypeName} · {room.bed} · {room.guests}
              </p>
            </div>
            <span className="shrink-0 rounded-lg border border-white/15 bg-black/30 px-2 py-1 text-[9.5px] font-bold text-[#e8ce9c] backdrop-blur-md">
              {formatINR(room.price)}/nt
            </span>
          </div>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto">
          <div className="space-y-2.5 p-3">
            {/* Thin status strip */}
            <div
              className={`flex items-center gap-2.5 rounded-[14px] border px-3 py-2 ${meta.soft}`}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${meta.accent}`} strokeWidth={2} />
              <p className="min-w-0 flex-1 truncate text-[10.5px] font-semibold text-ink">
                {meta.hint}
              </p>
              {isOccupied && booking ? (
                <span className={`shrink-0 text-[9.5px] font-bold ${meta.accent}`}>
                  {nightsLeft} {nightsLeft === 1 ? 'night' : 'nights'} left
                </span>
              ) : null}
            </div>

            {booking ? (
              <>
                {/* Guest + stay combined */}
                <section className="overflow-hidden rounded-[16px] border border-[#0e283e]/8 bg-white shadow-[0_4px_14px_rgba(14,40,62,0.04)]">
                  <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#173e5e] to-[#102c44] px-3 py-2.5 text-white">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e8ce9c]/35 bg-[#e8ce9c]/15 text-[10.5px] font-bold text-[#e8ce9c]">
                      {getInitials(guestName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#e8ce9c]/85">
                        {isDeparting ? 'Departing' : isOccupied ? 'In-house guest' : 'Arriving today'}
                      </p>
                      <p className="truncate text-[12.5px] font-bold leading-tight">
                        {guestName}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold text-white/80">
                      {booking.id || '—'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 border-b border-[#0e283e]/6 px-2.5 py-2">
                    <a
                      href={
                        booking.mobile
                          ? `tel:+91${String(booking.mobile).replace(/\D/g, '')}`
                          : undefined
                      }
                      className={`inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-[#0e283e]/8 bg-[#fbfaf8] px-2 py-1.5 text-[9.5px] font-semibold text-ink transition ${
                        booking.mobile
                          ? 'hover:border-[#1a4468]/30'
                          : 'pointer-events-none opacity-55'
                      }`}
                    >
                      <Phone className="h-3 w-3 shrink-0 text-[#1a4468]" />
                      <span className="truncate">
                        {booking.mobile ? `+91 ${booking.mobile}` : 'No mobile'}
                      </span>
                    </a>
                    <a
                      href={guest.email ? `mailto:${guest.email}` : undefined}
                      className={`inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-[#0e283e]/8 bg-[#fbfaf8] px-2 py-1.5 text-[9.5px] font-semibold text-ink transition ${
                        guest.email
                          ? 'hover:border-[#1a4468]/30'
                          : 'pointer-events-none opacity-55'
                      }`}
                    >
                      <Mail className="h-3 w-3 shrink-0 text-[#9a6515]" />
                      <span className="truncate">{guest.email || 'No email'}</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-2 divide-x divide-[#0e283e]/6">
                    <div className="px-3 py-2">
                      <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.12em] text-[#1f6b48]">
                        <LogIn className="h-2.5 w-2.5" />
                        Check-in
                      </p>
                      <p className="mt-0.5 text-[10.5px] font-bold text-ink">
                        {formatLongDate(stay.checkIn)}
                      </p>
                      <p className="text-[8.5px] text-ink-muted">From 2:00 PM</p>
                    </div>
                    <div className="px-3 py-2">
                      <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.12em] text-[#9a6515]">
                        <LogOut className="h-2.5 w-2.5" />
                        Check-out
                      </p>
                      <p className="mt-0.5 text-[10.5px] font-bold text-ink">
                        {formatLongDate(stay.checkOut)}
                      </p>
                      <p className="text-[8.5px] text-ink-muted">Until 11:00 AM</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 border-t border-[#0e283e]/6 px-3 py-0.5">
                    <InfoLine
                      icon={Users}
                      label="Guests"
                      value={formatGuestBreakdown(
                        stay.guests || { adults: 1, children: 0 },
                      )}
                    />
                    <InfoLine
                      icon={Clock}
                      label="Arrival"
                      value={formatTime(guest.arrivalTime, 'Not set')}
                    />
                  </div>
                  <div className="border-t border-[#0e283e]/6 px-3">
                    <InfoLine
                      icon={CalendarDays}
                      label="Stay length"
                      value={`${nights} ${nights === 1 ? 'night' : 'nights'}`}
                    />
                  </div>
                </section>

                {guest.requests ? (
                  <section className="rounded-[14px] border border-[#e8ce9c]/50 bg-[#fbf4e5] px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#8f7443]">
                      <Sparkles className="h-2.5 w-2.5" />
                      Special request
                    </p>
                    <p className="mt-1 text-[10.5px] font-medium leading-relaxed text-[#5e4b26]">
                      {guest.requests}
                    </p>
                  </section>
                ) : null}

                {/* Payment compact */}
                <section className="rounded-[16px] border border-[#0e283e]/8 bg-white px-3 shadow-[0_4px_14px_rgba(14,40,62,0.04)]">
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eef7f1] text-[#1f6b48]">
                        <CreditCard className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[10.5px] font-bold text-ink">
                          {booking.payment || 'Pay at check-in'}
                        </span>
                        <span className="block text-[8.5px] text-ink-muted">
                          Booked {formatBookedOn(booking.createdAt)}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="font-display text-[18px] font-semibold leading-none text-forest tabular-nums">
                        {formatINR(pricing.total)}
                      </span>
                      <span className="mt-0.5 block text-[8px] text-ink-muted">
                        {pricing.roomTotal
                          ? `${formatINR(pricing.roomTotal)} + ${formatINR(pricing.taxes)} GST`
                          : 'Incl. taxes'}
                      </span>
                    </span>
                  </div>
                </section>

                {room.nextBooking && room.status === 'occupied' ? (
                  <div className="flex items-center gap-2.5 rounded-[14px] border border-[#bfd5e8] bg-[#f4f9fd] px-3 py-2">
                    <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-[#1d4e74]" />
                    <p className="min-w-0 flex-1 truncate text-[10px] font-semibold text-ink">
                      <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#1d4e74]">
                        Next ·{' '}
                      </span>
                      {getGuestName(room.nextBooking)} ·{' '}
                      {formatDisplayDate(room.nextBooking.stay?.checkIn)} –{' '}
                      {formatDisplayDate(room.nextBooking.stay?.checkOut)}
                    </p>
                  </div>
                ) : null}

                {room.todayArrival && room.status === 'departing' ? (
                  <div className="flex items-center gap-2.5 rounded-[14px] border border-[#bfd5e8] bg-[#f4f9fd] px-3 py-2">
                    <LogIn className="h-3.5 w-3.5 shrink-0 text-[#1d4e74]" />
                    <p className="min-w-0 flex-1 truncate text-[10px] font-semibold text-ink">
                      <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#1d4e74]">
                        Arriving today ·{' '}
                      </span>
                      {getGuestName(room.todayArrival)} · from 2:00 PM
                    </p>
                  </div>
                ) : null}
              </>
            ) : (
              <section className="rounded-[16px] border border-[#b9dfc7] bg-gradient-to-br from-white to-[#eaf6ef] p-3.5 text-center">
                <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1f6b48] shadow-[0_6px_16px_rgba(47,125,91,0.14)]">
                  <DoorOpen className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <p className="mt-2 font-display text-[15px] font-semibold text-ink">
                  Ready for the next guest
                </p>
                <p className="mx-auto mt-1 max-w-[280px] text-[10px] leading-relaxed text-ink-muted">
                  No guest is currently checked into Room {room.number}.
                  {room.nextBooking
                    ? ` Next arrival: ${getGuestName(room.nextBooking)} on ${formatDisplayDate(room.nextBooking.stay?.checkIn)}.`
                    : ' No upcoming bookings assigned.'}
                </p>
              </section>
            )}

          </div>
        </div>
      </aside>
    </div>
  )
}

export default function RoomStatusWorkspace() {
  const [bookings, setBookings] = useState(readStoredBookings)
  const [now, setNow] = useState(() => new Date())
  const [selectedRoomId, setSelectedRoomId] = useState(null)

  const refresh = useCallback(() => {
    setBookings(readStoredBookings())
    setNow(new Date())
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === BOOKINGS_STORAGE_KEY) {
        refresh()
      }
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('focus', refresh)
    const timer = window.setInterval(() => setNow(new Date()), 60000)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('focus', refresh)
      window.clearInterval(timer)
    }
  }, [refresh])

  const today = toISODate(now)

  const assignedByRoom = useMemo(
    () => assignBookingsToRooms(bookings),
    [bookings],
  )

  const rooms = useMemo(
    () =>
      ADMIN_ROOMS.map((room) => {
        const roomBookings = assignedByRoom.get(room.id) || []
        const state = resolveRoomState({ roomBookings, now, today })
        return {
          ...room,
          ...state,
          roomBookings,
        }
      }),
    [assignedByRoom, now, today],
  )

  const bookingRoomMap = useMemo(() => {
    const map = new Map()
    ADMIN_ROOMS.forEach((room) => {
      ;(assignedByRoom.get(room.id) || []).forEach((booking) => {
        map.set(booking, room.number)
      })
    })
    return map
  }, [assignedByRoom])

  const occupiedCount = rooms.filter((room) => room.status === 'occupied').length
  const availableCount = rooms.filter((room) => room.status === 'available').length
  const statusCounts = {
    occupied: occupiedCount,
    arriving: rooms.filter((room) => room.status === 'arriving').length,
    departing: rooms.filter((room) => room.status === 'departing').length,
    available: availableCount,
  }
  const statusOrder = ['occupied', 'arriving', 'departing', 'available']
  const occupancyRate = rooms.length
    ? Math.round((occupiedCount / rooms.length) * 100)
    : 0

  const arrivalsToday = useMemo(
    () =>
      bookings
        .filter((booking) => booking?.stay?.checkIn === today)
        .sort((a, b) =>
          String(a.stay.checkIn).localeCompare(String(b.stay.checkIn)),
        ),
    [bookings, today],
  )

  const departuresToday = useMemo(
    () =>
      bookings
        .filter((booking) => booking?.stay?.checkOut === today)
        .sort((a, b) =>
          String(a.stay.checkOut).localeCompare(String(b.stay.checkOut)),
        ),
    [bookings, today],
  )

  const selectedRoom =
    rooms.find((room) => room.id === selectedRoomId) || null

  const closeDrawer = useCallback(() => setSelectedRoomId(null), [])

  const timeLabel = now.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  })
  const dateLabel = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <section className="mt-3 space-y-3">
      <div className="relative overflow-hidden rounded-[18px] border border-[#0e283e]/10 bg-gradient-to-r from-[#173e5e] via-[#102c44] to-[#0a1f32] px-3.5 py-3 text-white shadow-[0_10px_26px_rgba(10,31,50,0.16)] sm:px-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full bg-[#e8ce9c]/12 blur-2xl"
        />

        <div className="relative flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/8 text-[#e8ce9c]">
              <DoorOpen className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="font-display text-[17px] font-semibold leading-tight sm:text-[19px]">
                  Today’s occupancy
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#e8ce9c]/25 bg-[#e8ce9c]/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#e8ce9c]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7dd3a4]" />
                  Live
                </span>
                <span className="text-[9.5px] font-medium text-white/55">
                  {dateLabel} · {timeLabel}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-white/65">
                Occupied, booked-not-arrived, checkout due and free rooms at a glance.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/8 px-2.5 py-1.5 backdrop-blur-sm">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/50">
                  Occupancy
                </p>
                <p className="text-[11px] font-bold leading-tight text-[#e8ce9c] tabular-nums">
                  {occupancyRate}%
                  <span className="ml-1 text-[9px] font-medium text-white/60">
                    {occupiedCount}/{rooms.length} rooms
                  </span>
                </p>
              </div>
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/12">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-[#e8ce9c] to-[#7dd3a4] transition-all duration-500"
                  style={{ width: `${occupancyRate}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={refresh}
              aria-label="Refresh room status"
              title="Refresh room status"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/18"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-[16px] border border-[#0e283e]/8 bg-white px-3 py-2 shadow-[0_5px_14px_rgba(14,40,62,0.04)] sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {statusOrder.map((status) => {
            const meta = STATUS_META[status]
            return (
              <span
                key={status}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold ${meta.pill}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
                <span className="tabular-nums opacity-70">
                  {statusCounts[status]}
                </span>
              </span>
            )
          })}
        </div>
        <p className="text-[9px] leading-snug text-ink-muted sm:ml-auto sm:text-right">
          <b className="font-semibold text-ink">Occupied</b> = guest in room now ·{' '}
          <b className="font-semibold text-ink">Arriving today</b> = booked but not
          checked in yet
        </p>
      </div>

      <Panel
        title="Live floor status"
        description="Click any room to view guest details and booking information."
        action={
          <span className="hidden items-center gap-1.5 rounded-full border border-[#0e283e]/10 bg-[#fbf9f5] px-2.5 py-1 text-[9.5px] font-semibold text-ink-muted sm:inline-flex">
            <BedDouble className="h-3 w-3 text-[#8f7443]" />
            {rooms.length} rooms · JoysStay House
          </span>
        }
      >
        <div className="relative mt-3 overflow-hidden rounded-[24px] border border-[#0e283e]/10 bg-gradient-to-b from-[#f1eadf] via-[#f7f2e9] to-[#e9e0d3] p-2.5 shadow-[0_10px_30px_rgba(14,40,62,0.07)] sm:p-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                'radial-gradient(rgba(14,40,62,0.12) 0.75px, transparent 0.75px)',
              backgroundSize: '18px 18px',
            }}
          />

          <div className="relative mx-auto max-w-[1180px]">
            <div
              aria-hidden="true"
              className="relative mx-auto h-3.5 w-[90%] sm:h-4"
            >
              <div
                className="absolute inset-0 bg-gradient-to-b from-[#28587f] via-[#173e5e] to-[#102c44]"
                style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
              />
              <div className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0a1f32]/30" />
            </div>

            <div className="rounded-b-[20px] rounded-t-[8px] border border-white/10 bg-gradient-to-b from-[#173e5e] via-[#102c44] to-[#0a1f32] p-2 shadow-[0_16px_34px_rgba(7,24,39,0.24)]">
              <div className="flex flex-wrap items-center justify-end gap-2 px-1.5 pb-2 pt-0.5 text-white">
                <div className="flex flex-wrap items-center gap-1.5 text-[8.5px] font-semibold">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/8 px-2 py-0.5 text-[#f4c7c1]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f97066]" />
                    Occupied {occupiedCount}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/8 px-2 py-0.5 text-[#a7e3c0]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7dd3a4]" />
                    Available {availableCount}
                  </span>
                </div>
              </div>

              <div className="rounded-[16px] border border-white/10 bg-[#f8f4ec] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  {rooms.map((room) => (
                    <RoomStatusCard
                      key={room.id}
                      room={room}
                      onSelect={setSelectedRoomId}
                    />
                  ))}
                  <LobbyStatusTile />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <Panel
        title="Today's movements"
        description="Scheduled arrivals and departures for today."
        action={
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#bfd5e8] bg-[#f4f9fd] px-1.5 py-0.5 text-[8.5px] font-bold text-[#1d4e74]">
              <LogIn className="h-2.5 w-2.5" />
              {arrivalsToday.length} arrivals
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#efd4a3] bg-[#fffaf1] px-1.5 py-0.5 text-[8.5px] font-bold text-[#9a6515]">
              <LogOut className="h-2.5 w-2.5" />
              {departuresToday.length} departures
            </span>
          </div>
        }
      >
        <div className="mt-2.5 grid gap-2 md:grid-cols-2">
          <div className="rounded-[14px] border border-[#0e283e]/8 bg-[#fbfaf8] px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#1d4e74]">
                Arrivals
              </p>
              <span className="text-[8px] font-medium text-ink-muted/70">
                From 2:00 PM
              </span>
            </div>
            <div className="mt-0.5 divide-y divide-[#0e283e]/6">
              {arrivalsToday.length > 0 ? (
                arrivalsToday.map((booking, index) => (
                  <MovementRow
                    key={`${booking.id || 'arrival'}-${index}`}
                    booking={booking}
                    roomNumber={bookingRoomMap.get(booking) || '—'}
                    type="arrival"
                  />
                ))
              ) : (
                <p className="py-2 text-[9.5px] text-ink-muted/75">
                  No arrivals scheduled today.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-[14px] border border-[#0e283e]/8 bg-[#fbfaf8] px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#9a6515]">
                Departures
              </p>
              <span className="text-[8px] font-medium text-ink-muted/70">
                By 11:00 AM
              </span>
            </div>
            <div className="mt-0.5 divide-y divide-[#0e283e]/6">
              {departuresToday.length > 0 ? (
                departuresToday.map((booking, index) => (
                  <MovementRow
                    key={`${booking.id || 'departure'}-${index}`}
                    booking={booking}
                    roomNumber={bookingRoomMap.get(booking) || '—'}
                    type="departure"
                  />
                ))
              ) : (
                <p className="py-2 text-[9.5px] text-ink-muted/75">
                  No check-outs scheduled today.
                </p>
              )}
            </div>
          </div>
        </div>
      </Panel>

      {selectedRoom ? (
        <RoomStatusDrawer
          key={selectedRoom.id}
          room={selectedRoom}
          onClose={closeDrawer}
        />
      ) : null}
    </section>
  )
}
