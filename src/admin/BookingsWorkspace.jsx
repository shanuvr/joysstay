import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { JoysStayLogo } from '../components/hero/Icons'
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
  parseISODate,
  todayISO,
} from '../utils/booking'

function pad(value) {
  return String(value).padStart(2, '0')
}

function shiftISO(iso, days) {
  const date = parseISODate(iso)
  if (!date) return iso
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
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
  return [guest.firstName, guest.lastName]
    .filter(Boolean)
    .join(' ')
    .trim() || 'Guest'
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

function bookingOverlapsRange(booking, fromDate, rangeEndExclusive) {
  const checkIn = booking?.stay?.checkIn
  const checkOut = booking?.stay?.checkOut
  return Boolean(
    checkIn && checkOut && checkIn < rangeEndExclusive && checkOut > fromDate,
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

export function RoomIllustration({ booked = false, tone }) {
  const palettes = {
    booked: {
      floor: '#fdf1ef',
      edge: '#efc4be',
      rug: '#f6d8d4',
      frame: '#e6aaa3',
      wood: '#b78876',
      mattress: '#fffafa',
      pillow: '#ffffff',
      blanket: '#c96d64',
      blanketFold: '#b9564d',
      lamp: '#f0c17b',
      plant: '#c08d86',
    },
    disabled: {
      floor: '#f1f3f5',
      edge: '#d0d9e1',
      rug: '#e4e9ee',
      frame: '#b8c4d0',
      wood: '#9b8478',
      mattress: '#fcfcfd',
      pillow: '#ffffff',
      blanket: '#8b98a6',
      blanketFold: '#778593',
      lamp: '#d9b98a',
      plant: '#9da9a2',
    },
    available: {
      floor: '#eff9f2',
      edge: '#bfe2ca',
      rug: '#d7eddd',
      frame: '#9dceb1',
      wood: '#b58a6e',
      mattress: '#ffffff',
      pillow: '#ffffff',
      blanket: '#5c9e7c',
      blanketFold: '#4a8868',
      lamp: '#f2c57b',
      plant: '#6aa184',
    },
  }
  const c = palettes[tone] || (booked ? palettes.booked : palettes.available)

  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full" aria-hidden="true">
      <rect
        x="5"
        y="6"
        width="230"
        height="128"
        rx="18"
        fill={c.floor}
        stroke={c.edge}
        strokeWidth="1.5"
      />
      <rect
        x="62"
        y="20"
        width="124"
        height="104"
        rx="22"
        fill={c.rug}
        opacity="0.75"
      />
      <rect
        x="75"
        y="35"
        width="102"
        height="86"
        rx="14"
        fill="#0b1f30"
        opacity="0.06"
      />
      <rect x="73" y="28" width="100" height="19" rx="8" fill={c.wood} />
      <rect
        x="71"
        y="37"
        width="104"
        height="78"
        rx="13"
        fill={c.mattress}
        stroke={c.frame}
        strokeWidth="1.5"
      />
      <path
        d="M71 62 H175 V103 Q175 115 163 115 H83 Q71 115 71 103 Z"
        fill={c.blanket}
      />
      <rect
        x="71"
        y="62"
        width="104"
        height="10"
        fill={c.blanketFold}
        opacity="0.55"
      />
      <path
        d="M78 82 H168 M78 92 H168"
        stroke="#ffffff"
        strokeOpacity="0.22"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="81"
        y="45"
        width="37"
        height="21"
        rx="8"
        fill={c.pillow}
        stroke={c.frame}
        strokeWidth="1.3"
      />
      <rect
        x="128"
        y="45"
        width="37"
        height="21"
        rx="8"
        fill={c.pillow}
        stroke={c.frame}
        strokeWidth="1.3"
      />
      <path
        d="M89 50 H110 M136 50 H157"
        stroke={c.frame}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <rect x="28" y="58" width="31" height="35" rx="8" fill={c.wood} />
      <rect
        x="33"
        y="63"
        width="21"
        height="2.5"
        rx="1.25"
        fill="#ffffff"
        opacity="0.35"
      />
      <path
        d="M43.5 45 V58"
        stroke={c.wood}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M34 45 Q43.5 30 53 45 Z" fill={c.lamp} />
      <circle cx="43.5" cy="46" r="2" fill="#fff6df" />
      <rect
        x="193"
        y="34"
        width="28"
        height="49"
        rx="6"
        fill="#ffffff"
        stroke={c.frame}
        strokeWidth="1.5"
      />
      <path
        d="M207 34 V83 M193 57 H221"
        stroke={c.frame}
        strokeWidth="1.2"
      />
      <rect x="34" y="106" width="17" height="14" rx="4" fill={c.wood} />
      <path
        d="M42.5 106 C36 100 34 92 36 86 C42 88 44 95 42.5 106 Z"
        fill={c.plant}
      />
      <path
        d="M42.5 106 C49 100 51 92 49 86 C43 88 41 95 42.5 106 Z"
        fill={c.plant}
        opacity="0.85"
      />
    </svg>
  )
}

const ROOM_STATE_STYLES = {
  booked: {
    label: 'Booked',
    tone: 'booked',
    card: 'border-[#e3a49e] bg-gradient-to-b from-[#fff9f8] via-[#fdf4f2] to-[#fbe9e6] shadow-[0_8px_20px_rgba(180,35,24,0.11)] hover:-translate-y-0.5 hover:border-[#c95349] focus-visible:ring-[#d92d20]',
    glow: 'bg-[#f04438]/20',
    watermark: 'text-[#b42318]',
    footerBorder: 'border-[#f2c1bc]',
    arrow:
      'border-[#f2c1bc] text-[#b42318] group-hover:translate-x-0.5',
  },
  available: {
    label: 'Available',
    tone: 'available',
    card: 'border-[#9fd0b3] bg-gradient-to-b from-[#f7fdf9] via-[#eff9f2] to-[#e4f3e9] shadow-[0_8px_20px_rgba(47,125,91,0.11)] hover:-translate-y-0.5 hover:border-[#2e7d5b] focus-visible:ring-[#2e7d5b]',
    glow: 'bg-[#2e7d5b]/20',
    watermark: 'text-[#0e283e]',
    footerBorder: 'border-[#cde8d6]',
    arrow:
      'border-[#b9dfc7] text-[#1f6b48] group-hover:translate-x-0.5',
  },
}

function StatusPill({ status = 'available' }) {
  const pills = {
    booked: {
      classes: 'border-[#f2c1bc] bg-[#fdebe9] text-[#b42318]',
      dot: 'bg-[#d92d20]',
      label: 'Booked',
    },
    available: {
      classes: 'border-[#b9dfc7] bg-[#eaf7ee] text-[#1f6b48]',
      dot: 'bg-[#2e7d5b]',
      label: 'Available',
    },
  }
  const pill = pills[status] || pills.available

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.06em] sm:gap-1 sm:px-2 sm:text-[8.5px] sm:tracking-[0.1em] ${pill.classes}`}
    >
      <span className={`h-1 w-1 rounded-full ${pill.dot}`} />
      {pill.label}
    </span>
  )
}

function DateBox({ id, label, value, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex h-9 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2 transition focus-within:border-[#1a4468] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1a4468]/10"
    >
      <CalendarDays className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
      <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-muted">
        {label}
      </span>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-[104px] bg-transparent text-[11.5px] font-semibold text-ink outline-none [color-scheme:light]"
      />
    </label>
  )
}

export function LobbyIllustration() {
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full" aria-hidden="true">
      <rect
        x="5"
        y="6"
        width="230"
        height="128"
        rx="18"
        fill="#f7f3ec"
        stroke="#d8cdbd"
        strokeWidth="1.5"
      />
      <rect x="52" y="98" width="112" height="18" rx="9" fill="#e6dbc8" />
      <rect
        x="92"
        y="28"
        width="56"
        height="88"
        rx="8"
        fill="#e8dccb"
        stroke="#b9a98f"
        strokeWidth="2"
      />
      <rect
        x="99"
        y="36"
        width="42"
        height="72"
        rx="5"
        fill="#fbf8f2"
        stroke="#cbbba1"
        strokeWidth="1.2"
      />
      <circle cx="133" cy="74" r="2.5" fill="#8f7443" />
      <path
        d="M86 116 H154"
        stroke="#b9a98f"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="22" y="76" width="46" height="32" rx="7" fill="#b58a6e" />
      <rect
        x="27"
        y="81"
        width="36"
        height="6"
        rx="3"
        fill="#ffffff"
        opacity="0.35"
      />
      <rect x="32" y="64" width="26" height="14" rx="4" fill="#102c44" />
      <rect
        x="35"
        y="67"
        width="20"
        height="8"
        rx="2"
        fill="#e8ce9c"
        opacity="0.7"
      />
      <rect x="188" y="92" width="18" height="16" rx="4" fill="#b58a6e" />
      <path
        d="M197 92 C188 84 187 74 190 67 C198 70 200 80 197 92Z"
        fill="#6aa184"
      />
      <path
        d="M197 92 C206 84 207 74 204 67 C196 70 194 80 197 92Z"
        fill="#6aa184"
        opacity="0.85"
      />
      <path
        d="M140 32 V46"
        stroke="#b9a98f"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M128 32 Q140 18 152 32Z" fill="#f0c17b" />
      <circle cx="140" cy="33" r="2.5" fill="#fff6df" />
    </svg>
  )
}

function LobbyBlock() {
  return (
    <div className="flex h-full min-h-[132px] flex-col justify-between rounded-[14px] border border-[#0e283e]/10 bg-gradient-to-b from-[#f6f1e8] via-[#f2ece2] to-[#e9e1d4] p-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-[#0e283e]/10 bg-white/80 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Common area
        </span>
        <span className="text-[8.5px] font-medium text-ink-muted">
          Entrance
        </span>
      </div>

      <div className="flex flex-1 items-center gap-2 py-1">
        <div className="w-[43%] max-w-[96px] shrink-0">
          <LobbyIllustration />
        </div>
        <div className="min-w-0">
          <p className="text-[11.5px] font-bold leading-snug text-ink">
            Main Entrance &amp; Lounge
          </p>
          <p className="mt-0.5 text-[9.5px] leading-snug text-ink-muted">
            Reception · Check-in desk
          </p>
        </div>
      </div>
    </div>
  )
}

function RoomBlock({ room, onSelect }) {
  const primaryBooking = room.bookings[0] || null
  const extraCount = room.bookings.length - 1
  const displayStatus = room.isBooked ? 'booked' : 'available'
  const state = ROOM_STATE_STYLES[displayStatus]

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Room ${room.number}, ${room.roomTypeName}, ${state.label.toLowerCase()}`}
      className={`group relative flex min-h-[132px] w-full flex-col overflow-hidden rounded-[14px] border-2 p-1.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:p-2 ${state.card}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl ${state.glow}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-1 top-4 font-display text-[40px] font-semibold leading-none opacity-[0.07] ${state.watermark}`}
      >
        {room.number}
      </span>

      <div className="relative flex items-center justify-between gap-1 sm:gap-2">
        <div className="flex items-baseline gap-1 sm:gap-1.5">
          <p className="hidden text-[8.5px] font-bold uppercase tracking-[0.16em] text-ink-muted sm:block">
            Room
          </p>
          <p className="font-display text-[16px] font-semibold leading-none text-ink sm:text-[19px]">
            {room.number}
          </p>
        </div>
        <StatusPill status={displayStatus} />
      </div>

      <div className="relative mt-1 flex flex-1 items-center gap-1.5 sm:gap-2">
        <div className="w-[38%] max-w-[64px] shrink-0 sm:w-[42%] sm:max-w-[96px]">
          <RoomIllustration tone={state.tone} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10.5px] font-bold leading-tight text-ink sm:text-[11.5px]">
            {room.roomTypeName}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[8.5px] text-ink-muted sm:text-[9.5px]">
            <BedDouble className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
            <span className="truncate">
              {room.bed} · {room.guests}
            </span>
          </p>
          <p className="mt-1 text-[9.5px] font-bold text-forest tabular-nums sm:text-[10.5px]">
            {formatINR(room.price)}
            <span className="hidden text-[8.5px] font-medium text-ink-muted sm:inline">
              {' '}
              / night
            </span>
          </p>
        </div>
      </div>

      <div
        className={`relative mt-1 flex items-center justify-between gap-1 rounded-lg border bg-white/75 px-1.5 py-1 sm:gap-2 sm:px-2 ${state.footerBorder}`}
      >
        <div className="min-w-0">
          {primaryBooking ? (
            <>
              <p className="truncate text-[9.5px] font-semibold text-ink sm:text-[10.5px]">
                Booked by {getGuestName(primaryBooking)}
                {extraCount > 0 ? ` +${extraCount}` : ''}
              </p>
              <p className="mt-0.5 truncate text-[8px] text-ink-muted sm:text-[9px]">
                {formatDisplayDate(primaryBooking.stay.checkIn)} –{' '}
                {formatDisplayDate(primaryBooking.stay.checkOut)}
              </p>
            </>
          ) : (
            <>
              <p className="text-[9.5px] font-semibold text-[#1f6b48] sm:text-[10.5px]">
                Ready for guests
              </p>
              <p className="mt-0.5 text-[8px] text-ink-muted sm:text-[9px]">
                No booking in this range
              </p>
            </>
          )}
        </div>
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border bg-white transition sm:h-5 sm:w-5 ${state.arrow}`}
        >
          <ArrowRight className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
        </span>
      </div>
    </button>
  )
}

function RoomGrid({ rooms, onSelect, includeLobby = false }) {
  return (
    <div className="rounded-[16px] border border-white/10 bg-[#f8f4ec] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 sm:gap-2 xl:grid-cols-3">
        {rooms.map((room) => (
          <RoomBlock
            key={room.id}
            room={room}
            onSelect={() => onSelect(room.id)}
          />
        ))}
        {includeLobby && <LobbyBlock />}
      </div>
    </div>
  )
}

function BuildingMap({ roomStates, availableCount, bookedCount, onSelect }) {
  return (
    <div className="relative mt-2.5 overflow-hidden rounded-[24px] border border-[#0e283e]/10 bg-gradient-to-b from-[#f1eadf] via-[#f7f2e9] to-[#e9e0d3] p-2 shadow-[0_10px_30px_rgba(14,40,62,0.07)] sm:p-3">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(rgba(14,40,62,0.12) 0.75px, transparent 0.75px)',
          backgroundSize: '18px 18px',
        }}
      />

      <div className="relative mx-auto max-w-[1080px]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="font-display text-[18px] font-semibold leading-tight text-ink sm:text-[20px]">
              Room occupancy
            </h3>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
              Live building view
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#b9dfc7] bg-[#eaf7ee] px-2.5 py-1 text-[9.5px] font-semibold text-[#1f6b48]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2e7d5b]" />
              {availableCount} available
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#f2c1bc] bg-[#fdebe9] px-2.5 py-1 text-[9.5px] font-semibold text-[#b42318]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d92d20]" />
              {bookedCount} booked
            </span>
            <span className="hidden text-[9.5px] text-ink-muted md:inline">
              Click a room for details
            </span>
          </div>
        </div>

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
          <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5 pt-0.5 text-white">
            <div className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-md border border-white/10 bg-white/10">
                <JoysStayLogo className="h-3.5 w-4 text-[#e8ce9c]" />
              </span>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#e8ce9c]">
                  JoysStay House
                </p>
                <p className="text-[8.5px] text-white/50">
                  5 rooms · lobby
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[8px] font-medium text-white/65">
              Room map
            </span>
          </div>

          <RoomGrid
            rooms={roomStates}
            onSelect={onSelect}
            includeLobby
          />
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          {label}
        </p>
        <p className="mt-0.5 break-words text-[12.5px] font-medium leading-relaxed text-ink">
          {value}
        </p>
      </div>
    </div>
  )
}

function BookingDetails({ booking }) {
  const guest = booking.guest || {}
  const stay = booking.stay || {}
  const guests = {
    adults: stay.guests?.adults ?? 1,
    children: stay.guests?.children ?? 0,
  }
  const pricing = booking.pricing || { roomTotal: 0, taxes: 0, total: 0 }
  const guestName = getGuestName(booking)
  const address = [
    guest.address,
    guest.city,
    guest.state,
    guest.pincode,
    guest.country,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="mt-4 space-y-4">
      <section className="rounded-[20px] border border-[#0e283e]/8 bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#102c44] text-[13px] font-bold text-[#e8ce9c]">
            {getInitials(guestName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold text-ink">
              {guestName}
            </p>
            <p className="mt-0.5 truncate text-[10.5px] font-medium text-ink-muted">
              Booking ID · {booking.id || '—'}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-[#0e283e]/8 pt-4">
          <InfoRow
            icon={Phone}
            label="Mobile"
            value={booking.mobile ? `+91 ${booking.mobile}` : '—'}
          />
          <InfoRow icon={Mail} label="Email" value={guest.email || '—'} />
          <InfoRow icon={MapPin} label="Address" value={address || '—'} />
        </div>
      </section>

      <section className="rounded-[20px] border border-[#0e283e]/8 bg-white p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f7443]">
          Stay details
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#f7f4ee] p-3">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Check-in
            </p>
            <p className="mt-1 text-[12px] font-semibold leading-snug text-ink">
              {formatLongDate(stay.checkIn)}
            </p>
          </div>
          <div className="rounded-xl bg-[#f7f4ee] p-3">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Check-out
            </p>
            <p className="mt-1 text-[12px] font-semibold leading-snug text-ink">
              {formatLongDate(stay.checkOut)}
            </p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <InfoRow
            icon={Users}
            label="Guests"
            value={formatGuestBreakdown(guests)}
          />
          <InfoRow
            icon={Clock}
            label="Arrival time"
            value={guest.arrivalTime || 'Not specified'}
          />
        </div>
        {guest.requests && (
          <div className="mt-3 rounded-xl border border-[#e8ce9c]/45 bg-[#fbf5e8] px-3 py-2.5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#8f7443]">
              Special requests
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#5e4b26]">
              {guest.requests}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-[20px] border border-[#0e283e]/8 bg-white p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f7443]">
          Payment summary
        </p>
        <div className="mt-3 space-y-2 text-[12px]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-muted">Room charges</span>
            <span className="font-semibold text-ink tabular-nums">
              {formatINR(pricing.roomTotal)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-muted">Taxes &amp; fees (12% GST)</span>
            <span className="font-semibold text-ink tabular-nums">
              {formatINR(pricing.taxes)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-[#0e283e]/8 pt-2.5">
            <span className="font-semibold text-ink">
              {!booking.payment || booking.payment === 'Pay at check-in'
                ? 'Total payable at check-in'
                : 'Total paid'}
            </span>
            <span className="font-display text-[20px] font-semibold text-forest tabular-nums">
              {formatINR(pricing.total)}
            </span>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#eef7f1] px-3 py-2 text-[11px] font-medium text-[#1f6b48]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          {booking.payment || 'Pay at check-in'}
          {!booking.payment || booking.payment === 'Pay at check-in'
            ? ' · No online payment taken'
            : ' · Paid online'}
        </div>
        <p className="mt-3 text-[10.5px] text-ink-muted">
          Booked on {formatBookedOn(booking.createdAt)}
        </p>
      </section>
    </div>
  )
}

function AvailableRoomDetails({ room }) {
  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-[20px] border border-[#b9dfc7] bg-[#f2faf5] p-4">
        <div className="flex items-center gap-2 text-[#1f6b48]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <p className="text-[12.5px] font-semibold">
            Available for selected dates
          </p>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#3f6b54]">
          No booking is assigned to Room {room.number} for this date range.
        </p>
      </div>

      <section className="rounded-[20px] border border-[#0e283e]/8 bg-white p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f7443]">
          Room details
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <InfoRow icon={BedDouble} label="Bed" value={room.bed} />
          <InfoRow icon={Users} label="Capacity" value={room.guests} />
          <InfoRow
            icon={CreditCard}
            label="Tariff"
            value={`${formatINR(room.price)} / night`}
          />
          <InfoRow icon={User} label="Room type" value={room.roomTypeName} />
        </div>
      </section>

      <p className="rounded-2xl border border-dashed border-[#0e283e]/12 bg-white/60 px-4 py-3 text-[11.5px] leading-relaxed text-ink-muted">
        When a guest books this room on the website, their contact, stay, and
        payment details will appear here automatically.
      </p>
    </div>
  )
}

function RoomDetailDrawer({ room, onClose }) {
  const [activeIndex, setActiveIndex] = useState(0)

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

  const activeBooking = room.bookings[activeIndex] || room.bookings[0] || null

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-detail-title"
    >
      <button
        type="button"
        aria-label="Close room details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#071827]/55 backdrop-blur-sm"
      />
      <aside className="relative flex h-full w-full max-w-[460px] flex-col overflow-hidden bg-[#fbf9f5] shadow-[-20px_0_60px_rgba(4,16,28,0.3)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#0e283e]/8 bg-white/85 px-5 py-4 backdrop-blur">
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              {room.roomTypeName}
            </p>
            <h2
              id="room-detail-title"
              className="mt-0.5 font-display text-[24px] font-semibold leading-tight text-ink"
            >
              Room {room.number}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close room details"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted shadow-sm transition hover:border-[#0e283e]/25 hover:text-ink"
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-5">
          <div className="relative overflow-hidden rounded-[22px] border border-[#0e283e]/8 bg-white">
            {room.image ? (
              <img
                src={room.image}
                alt={room.alt}
                className="h-36 w-full object-cover"
              />
            ) : (
              <div className="h-36 w-full bg-[#e8dfd0]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#071827]/80 via-[#071827]/10 to-transparent" />
            <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
              <div className="min-w-0 text-white">
                <p className="truncate text-[11px] font-medium text-white/80">
                  {room.roomTypeName}
                </p>
                <p className="mt-0.5 truncate text-[12px] font-semibold">
                  {room.bed} · {room.guests}
                </p>
              </div>
              <StatusPill status={room.isBooked ? 'booked' : 'available'} />
            </div>
          </div>

          {activeBooking ? (
            <>
              {room.bookings.length > 1 && (
                <div className="mt-4 rounded-[18px] border border-[#0e283e]/8 bg-white p-2">
                  <p className="px-2 pb-1.5 pt-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Bookings in this range ({room.bookings.length})
                  </p>
                  <div className="grid gap-1">
                    {room.bookings.map((item, index) => {
                      const selected = index === activeIndex
                      return (
                        <button
                          key={`${item.id || 'booking'}-${index}`}
                          type="button"
                          onClick={() => setActiveIndex(index)}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[11.5px] transition ${
                            selected
                              ? 'bg-[#0e283e] text-white'
                              : 'text-ink hover:bg-[#0e283e]/5'
                          }`}
                        >
                          <span className="truncate font-semibold">
                            {getGuestName(item)}
                          </span>
                          <span
                            className={`shrink-0 text-[10px] ${
                              selected ? 'text-white/70' : 'text-ink-muted'
                            }`}
                          >
                            {formatDisplayDate(item.stay?.checkIn)} –{' '}
                            {formatDisplayDate(item.stay?.checkOut)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              <BookingDetails booking={activeBooking} />
            </>
          ) : (
            <AvailableRoomDetails room={room} />
          )}
        </div>
      </aside>
    </div>
  )
}

export default function BookingsWorkspace() {
  const [fromDate, setFromDate] = useState(() => todayISO())
  const [toDate, setToDate] = useState(() => todayISO())
  const [bookings, setBookings] = useState(readStoredBookings)
  const [selectedRoomId, setSelectedRoomId] = useState(null)

  const refreshBookings = useCallback(() => {
    setBookings(readStoredBookings())
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === BOOKINGS_STORAGE_KEY) refreshBookings()
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('focus', refreshBookings)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('focus', refreshBookings)
    }
  }, [refreshBookings])

  const handleFromChange = (value) => {
    if (!value) return
    setFromDate(value)
    setToDate((current) => (current && current < value ? value : current))
  }

  const handleToChange = (value) => {
    if (!value) return
    setToDate(value)
    setFromDate((current) => (current && current > value ? value : current))
  }

  const handleToday = () => {
    const today = todayISO()
    setFromDate(today)
    setToDate(today)
  }

  const rangeEndExclusive = shiftISO(toDate, 1)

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

  const roomStates = useMemo(
    () =>
      ADMIN_ROOMS.map((room) => {
        const roomBookings = (assignedByRoom.get(room.id) || [])
          .filter((booking) =>
            bookingOverlapsRange(booking, fromDate, rangeEndExclusive),
          )
          .sort((a, b) =>
            String(a.stay.checkIn).localeCompare(String(b.stay.checkIn)),
          )

        return {
          ...room,
          bookings: roomBookings,
          isBooked: roomBookings.length > 0,
        }
      }),
    [assignedByRoom, fromDate, rangeEndExclusive],
  )

  const bookedCount = roomStates.filter((room) => room.isBooked).length
  const availableCount = roomStates.length - bookedCount
  const dayCount = Math.max(1, getNights(fromDate, shiftISO(toDate, 1)))
  const rangeLabel =
    fromDate === toDate
      ? formatDisplayDate(fromDate, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : `${formatDisplayDate(fromDate, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })} – ${formatDisplayDate(toDate, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}`

  const selectedRoom =
    roomStates.find((room) => room.id === selectedRoomId) || null

  const closeDrawer = useCallback(() => setSelectedRoomId(null), [])

  return (
    <section className="mt-3">
      <div className="rounded-[18px] border border-[#0e283e]/8 bg-white px-3 py-2 shadow-[0_5px_14px_rgba(14,40,62,0.04)]">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
              Occupancy
            </p>
            <p className="text-[11.5px] font-semibold text-ink">
              {rangeLabel}
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-ink-muted/40 sm:block" />
            <p className="text-[10.5px] text-ink-muted">
              {dayCount} {dayCount === 1 ? 'day' : 'days'} selected
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DateBox
              id="booking-range-from"
              label="From"
              value={fromDate}
              onChange={handleFromChange}
            />
            <DateBox
              id="booking-range-to"
              label="To"
              value={toDate}
              onChange={handleToChange}
            />
            <button
              type="button"
              onClick={handleToday}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
            >
              <CalendarDays className="h-3.5 w-3.5 text-[#8f7443]" />
              Today
            </button>
            <button
              type="button"
              onClick={refreshBookings}
              aria-label="Refresh bookings"
              title="Refresh bookings"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#0e283e]/12 bg-white text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

        <BuildingMap
          roomStates={roomStates}
          availableCount={availableCount}
          bookedCount={bookedCount}
          onSelect={setSelectedRoomId}
        />

      {bookings.length === 0 && (
        <p className="mt-2.5 rounded-xl border border-dashed border-[#0e283e]/12 bg-white/70 px-3 py-2 text-center text-[11px] text-ink-muted">
          No bookings saved yet. Website reservations appear here automatically.
        </p>
      )}

      {selectedRoom && (
        <RoomDetailDrawer
          key={selectedRoom.id}
          room={selectedRoom}
          onClose={closeDrawer}
        />
      )}
    </section>
  )
}
