import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ADMIN_ROOMS, BOOKINGS_STORAGE_KEY } from '../data/adminRooms'
import {
  formatDisplayDate,
  formatGuestBreakdown,
  formatINR,
  formatLongDate,
  getNights,
  todayISO,
} from '../utils/booking'

const STATUS_META = {
  staying: {
    label: 'Staying',
    pill: 'border-[#b9dfc7] bg-[#eaf7ee] text-[#1f6b48]',
    dot: 'bg-[#2e7d5b]',
  },
  upcoming: {
    label: 'Upcoming',
    pill: 'border-[#bfd5e8] bg-[#edf5fb] text-[#1d4e74]',
    dot: 'bg-[#2f6f9f]',
  },
  past: {
    label: 'Past',
    pill: 'border-[#d3dbe2] bg-[#eef1f4] text-[#475467]',
    dot: 'bg-[#667085]',
  },
}

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'staying', label: 'Staying' },
  { id: 'past', label: 'Past' },
]

function readStoredBookings() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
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

function getBookingStayState(booking, today = todayISO()) {
  const checkIn = booking?.stay?.checkIn
  const checkOut = booking?.stay?.checkOut
  if (!checkIn || !checkOut) return 'past'
  if (checkIn <= today && checkOut > today) return 'staying'
  if (checkIn > today) return 'upcoming'
  return 'past'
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

function formatAddress(guest) {
  if (!guest) return ''
  return [
    guest.address,
    guest.city,
    guest.state,
    guest.pincode,
    guest.country,
  ]
    .filter(Boolean)
    .join(', ')
}

function buildGuestDirectory(bookings) {
  const today = todayISO()
  const directory = new Map()

  bookings.forEach((booking) => {
    if (!booking?.stay?.checkIn || !booking?.stay?.checkOut) return
    const guest = booking.guest || {}
    const name = getGuestName(booking)
    const email = String(guest.email || '').trim().toLowerCase()
    const mobile = String(booking.mobile || '').trim()
    const key = email || mobile || name.toLowerCase()

    if (!directory.has(key)) {
      directory.set(key, { key, bookings: [] })
    }
    directory.get(key).bookings.push(booking)
  })

  return Array.from(directory.values())
    .map((entry) => {
      const sortedByStay = [...entry.bookings].sort((a, b) =>
        String(b.stay.checkIn).localeCompare(String(a.stay.checkIn)),
      )
      const sortedByCreated = [...entry.bookings].sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || '')),
      )
      const profileBooking = sortedByCreated[0] || sortedByStay[0]
      const profileGuest = profileBooking?.guest || {}
      const fullName = getGuestName(profileBooking)
      const bookingStates = sortedByStay.map((booking) =>
        getBookingStayState(booking, today),
      )

      let status = 'past'
      if (bookingStates.includes('staying')) status = 'staying'
      else if (bookingStates.includes('upcoming')) status = 'upcoming'

      const nextBooking = [...sortedByStay]
        .filter((booking) => getBookingStayState(booking, today) !== 'past')
        .sort((a, b) => String(a.stay.checkIn).localeCompare(b.stay.checkIn))[0]
      const lastPastBooking = sortedByStay.find(
        (booking) => getBookingStayState(booking, today) === 'past',
      )
      const focusBooking = nextBooking || lastPastBooking || sortedByStay[0]

      const nights = sortedByStay.reduce(
        (total, booking) =>
          total +
          (Number(booking.stay.nights) ||
            getNights(booking.stay.checkIn, booking.stay.checkOut)),
        0,
      )
      const totalSpend = sortedByStay.reduce(
        (total, booking) => total + (Number(booking.pricing?.total) || 0),
        0,
      )

      return {
        key: entry.key,
        fullName,
        initials: getInitials(fullName),
        email: profileGuest.email || '',
        mobile: profileBooking?.mobile || '',
        city: profileGuest.city || '',
        state: profileGuest.state || '',
        guest: profileGuest,
        stays: sortedByStay.length,
        nights,
        totalSpend,
        status,
        isReturning: sortedByStay.length > 1,
        bookings: sortedByStay,
        focusBooking,
        latestCheckIn: sortedByStay[0]?.stay?.checkIn || '',
      }
    })
    .sort((a, b) => {
      const order = { staying: 0, upcoming: 1, past: 2 }
      return (
        order[a.status] - order[b.status] ||
        String(b.latestCheckIn).localeCompare(String(a.latestCheckIn))
      )
    })
}

function GuestStatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.past
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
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

function StayHistoryCard({ booking }) {
  const stay = booking.stay || {}
  const room = stay.room || {}
  const pricing = booking.pricing || {}
  const state = getBookingStayState(booking)
  const nights =
    Number(stay.nights) || getNights(stay.checkIn, stay.checkOut)
  const guestSummary = formatGuestBreakdown(
    stay.guests || { adults: 1, children: 0 },
  )
  const guest = booking.guest || {}

  return (
    <article className="rounded-[18px] border border-[#0e283e]/8 bg-white p-3.5">
      <div className="flex items-start gap-3">
        {room.image ? (
          <img
            src={room.image}
            alt={room.alt || room.name || 'Room'}
            className="h-14 w-16 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-[#f1ebe0] text-[#8f7443]">
            <BedDouble className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-bold text-ink">
                {room.name || 'Room stay'}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-ink-muted">
                Booking ID · {booking.id || '—'}
              </p>
            </div>
            <GuestStatusPill status={state} />
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-ink">
            {formatDisplayDate(stay.checkIn)} – {formatDisplayDate(stay.checkOut)}
          </p>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#0e283e]/10 bg-[#fbf9f5] px-2 py-0.5 text-[9.5px] font-medium text-ink-muted">
          <CalendarDays className="h-3 w-3 text-[#8f7443]" />
          {nights} {nights === 1 ? 'night' : 'nights'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#0e283e]/10 bg-[#fbf9f5] px-2 py-0.5 text-[9.5px] font-medium text-ink-muted">
          <Users className="h-3 w-3 text-[#8f7443]" />
          {guestSummary}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#cde8d6] bg-[#f2faf5] px-2 py-0.5 text-[9.5px] font-bold text-[#1f6b48] tabular-nums">
          <CreditCard className="h-3 w-3" />
          {formatINR(pricing.total)}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#0e283e]/8 pt-2.5">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            Check-in
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium leading-snug text-ink">
            {formatLongDate(stay.checkIn)}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            Check-out
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium leading-snug text-ink">
            {formatLongDate(stay.checkOut)}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            Payment
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium leading-snug text-ink">
            {booking.payment || 'Pay at check-in'}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
            Booked on
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium leading-snug text-ink">
            {formatBookedOn(booking.createdAt)}
          </p>
        </div>
      </div>

      {(guest.arrivalTime || guest.requests) && (
        <div className="mt-2.5 space-y-1.5 rounded-xl border border-[#e6dccb] bg-[#fbf8f1] px-2.5 py-2">
          {guest.arrivalTime && (
            <p className="flex items-start gap-1.5 text-[10.5px] leading-snug text-ink-muted">
              <Clock className="mt-0.5 h-3 w-3 shrink-0 text-[#8f7443]" />
              <span>
                <span className="font-semibold text-ink">Arrival:</span>{' '}
                {guest.arrivalTime}
              </span>
            </p>
          )}
          {guest.requests && (
            <p className="text-[10.5px] leading-snug text-ink-muted">
              <span className="font-semibold text-ink">Requests:</span>{' '}
              {guest.requests}
            </p>
          )}
        </div>
      )}
    </article>
  )
}

function GuestDetailDrawer({ guest, onClose }) {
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

  const address = formatAddress(guest.guest)

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-detail-title"
    >
      <button
        type="button"
        aria-label="Close guest details"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#071827]/55 backdrop-blur-sm"
      />
      <aside className="relative flex h-full w-full max-w-[460px] flex-col overflow-hidden bg-[#fbf9f5] shadow-[-20px_0_60px_rgba(4,16,28,0.3)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#0e283e]/8 bg-white/85 px-5 py-4 backdrop-blur">
          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Guest profile · {guest.stays}{' '}
              {guest.stays === 1 ? 'stay' : 'stays'}
            </p>
            <h2
              id="guest-detail-title"
              className="mt-0.5 truncate font-display text-[24px] font-semibold leading-tight text-ink"
            >
              {guest.fullName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guest details"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted shadow-sm transition hover:border-[#0e283e]/25 hover:text-ink"
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-5">
          <section className="rounded-[22px] border border-[#0e283e]/8 bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#102c44] text-[14px] font-bold text-[#e8ce9c]">
                {guest.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold text-ink">
                  {guest.fullName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <GuestStatusPill status={guest.status} />
                  {guest.isReturning && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#ecd3a0] bg-[#fdf3df] px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#9a6515]">
                      Returning
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 border-t border-[#0e283e]/8 pt-4">
              <InfoRow
                icon={Phone}
                label="Mobile"
                value={guest.mobile ? `+91 ${guest.mobile}` : '—'}
              />
              <InfoRow icon={Mail} label="Email" value={guest.email || '—'} />
              <InfoRow icon={MapPin} label="Address" value={address || '—'} />
            </div>
          </section>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-[18px] border border-[#0e283e]/8 bg-white p-3 text-center">
              <p className="text-[18px] font-bold leading-none text-ink tabular-nums">
                {guest.stays}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                {guest.stays === 1 ? 'Stay' : 'Stays'}
              </p>
            </div>
            <div className="rounded-[18px] border border-[#0e283e]/8 bg-white p-3 text-center">
              <p className="text-[18px] font-bold leading-none text-ink tabular-nums">
                {guest.nights}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                {guest.nights === 1 ? 'Night' : 'Nights'}
              </p>
            </div>
            <div className="rounded-[18px] border border-[#0e283e]/8 bg-white p-3 text-center">
              <p className="text-[15px] font-bold leading-none text-forest tabular-nums">
                {formatINR(guest.totalSpend)}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Total
              </p>
            </div>
          </div>

          <section className="mt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f7443]">
                Stay history
              </p>
              <span className="text-[10px] font-medium text-ink-muted">
                {guest.bookings.length}{' '}
                {guest.bookings.length === 1 ? 'booking' : 'bookings'}
              </span>
            </div>
            <div className="space-y-2.5">
              {guest.bookings.map((booking, index) => (
                <StayHistoryCard
                  key={`${booking.id || 'booking'}-${index}`}
                  booking={booking}
                />
              ))}
            </div>
          </section>

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#d9e8df] bg-[#f2faf5] px-3.5 py-3 text-[10.5px] leading-relaxed text-[#3f6b54]">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1f6b48]" />
            <span>
              Guest profiles are built automatically from confirmed website
              bookings stored in this browser.
            </span>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default function GuestsWorkspace() {
  const [bookings, setBookings] = useState(readStoredBookings)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [roomFilter, setRoomFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [selectedGuestKey, setSelectedGuestKey] = useState(null)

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

  const guests = useMemo(() => buildGuestDirectory(bookings), [bookings])

  const filteredGuests = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const hasDateFilter = Boolean(dateFrom || dateTo)

    const list = guests.filter((guest) => {
      if (statusFilter !== 'all' && guest.status !== statusFilter) {
        return false
      }

      if (roomFilter !== 'all') {
        const selectedUnit = ADMIN_ROOMS.find((room) => room.id === roomFilter)
        const matchesRoom = guest.bookings.some((booking) => {
          const bookingUnitId = booking?.roomId || booking?.stay?.unitId
          const bookingTypeId =
            booking?.stay?.roomId || booking?.stay?.room?.id || ''
          if (bookingUnitId && bookingUnitId === roomFilter) return true
          return Boolean(
            selectedUnit &&
              !bookingUnitId &&
              bookingTypeId === selectedUnit.roomTypeId,
          )
        })
        if (!matchesRoom) return false
      }

      if (hasDateFilter) {
        const matchesDate = guest.bookings.some((booking) => {
          const checkIn = booking?.stay?.checkIn
          const checkOut = booking?.stay?.checkOut
          if (!checkIn || !checkOut) return false
          if (dateFrom && checkOut <= dateFrom) return false
          if (dateTo && checkIn > dateTo) return false
          return true
        })
        if (!matchesDate) return false
      }

      if (!normalizedQuery) return true

      const searchable = [
        guest.fullName,
        guest.email,
        guest.mobile,
        guest.city,
        guest.state,
        ...guest.bookings.flatMap((booking) => [
          booking.id,
          booking.stay?.room?.name,
        ]),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchable.includes(normalizedQuery)
    })

    if (sortBy === 'default') return list

    const sorted = [...list]
    if (sortBy === 'recent') {
      sorted.sort((a, b) =>
        String(b.latestCheckIn).localeCompare(String(a.latestCheckIn)),
      )
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.fullName.localeCompare(b.fullName))
    } else if (sortBy === 'spend') {
      sorted.sort((a, b) => b.totalSpend - a.totalSpend)
    } else if (sortBy === 'stays') {
      sorted.sort((a, b) => b.stays - a.stays)
    }
    return sorted
  }, [guests, query, statusFilter, roomFilter, dateFrom, dateTo, sortBy])

  const totalStays = guests.reduce((total, guest) => total + guest.stays, 0)
  const hasDateFilter = Boolean(dateFrom || dateTo)
  const hasFilters =
    Boolean(query.trim()) ||
    statusFilter !== 'all' ||
    roomFilter !== 'all' ||
    hasDateFilter ||
    sortBy !== 'default'

  const selectedGuest =
    guests.find((guest) => guest.key === selectedGuestKey) || null

  const closeDrawer = useCallback(() => setSelectedGuestKey(null), [])

  const clearFilters = () => {
    setQuery('')
    setStatusFilter('all')
    setRoomFilter('all')
    setDateFrom('')
    setDateTo('')
    setSortBy('default')
  }

  const handleDateFromChange = (value) => {
    setDateFrom(value)
    if (dateTo && value && dateTo < value) setDateTo('')
  }

  const handleDateToChange = (value) => {
    setDateTo(value)
    if (dateFrom && value && dateFrom > value) setDateFrom('')
  }

  return (
    <section className="mt-3">
      <div className="rounded-[18px] border border-[#0e283e]/8 bg-white px-3 py-2 shadow-[0_5px_14px_rgba(14,40,62,0.04)]">
        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
              Guest directory
            </p>
            <p className="text-[11.5px] font-semibold text-ink">
              {filteredGuests.length === guests.length
                ? `${guests.length} ${guests.length === 1 ? 'guest' : 'guests'}`
                : `${filteredGuests.length} of ${guests.length} guests`}
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-ink-muted/40 sm:block" />
            <p className="text-[10.5px] text-ink-muted">
              {totalStays} {totalStays === 1 ? 'stay' : 'stays'} recorded
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2.5 transition focus-within:border-[#1a4468] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1a4468]/10">
              <Search className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search guests..."
                aria-label="Search guests"
                className="w-[155px] bg-transparent text-[11.5px] font-medium text-ink outline-none placeholder:text-ink-muted/70"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-ink-muted transition hover:bg-[#0e283e]/8 hover:text-ink"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label="Filter guests by status"
              className="flex items-center gap-0.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] p-1"
            >
              {FILTERS.map((filter) => {
                const active = statusFilter === filter.id
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setStatusFilter(filter.id)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                      active
                        ? 'bg-[#0e283e] text-white shadow-sm'
                        : 'text-ink-muted hover:bg-white hover:text-ink'
                    }`}
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#0e283e]/6 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <label className="flex h-8 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2 transition focus-within:border-[#1a4468] focus-within:bg-white">
              <CalendarDays className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
              <span className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                Stay
              </span>
              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(event) => handleDateFromChange(event.target.value)}
                aria-label="Stay from date"
                className="w-[96px] bg-transparent text-[10.5px] font-semibold text-ink outline-none [color-scheme:light]"
              />
            </label>
            <span className="text-[9px] font-semibold text-ink-muted/60">to</span>
            <label className="flex h-8 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2 transition focus-within:border-[#1a4468] focus-within:bg-white">
              <CalendarDays className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) => handleDateToChange(event.target.value)}
                aria-label="Stay to date"
                className="w-[96px] bg-transparent text-[10.5px] font-semibold text-ink outline-none [color-scheme:light]"
              />
            </label>
            {hasDateFilter && (
              <button
                type="button"
                onClick={() => {
                  setDateFrom('')
                  setDateTo('')
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#1a4468]/20 bg-[#edf3fa] px-2.5 text-[10px] font-semibold text-[#1a4468] transition hover:border-[#1a4468]/40"
              >
                <X className="h-3 w-3" />
                Clear dates
              </button>
            )}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <label className="flex h-8 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2.5 transition focus-within:border-[#1a4468] focus-within:bg-white">
              <BedDouble className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
              <span className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                Room
              </span>
              <select
                value={roomFilter}
                onChange={(event) => setRoomFilter(event.target.value)}
                aria-label="Filter guests by room"
                className="cursor-pointer bg-transparent text-[10.5px] font-semibold text-ink outline-none"
              >
                <option value="all">All rooms</option>
                {ADMIN_ROOMS.map((room) => (
                  <option key={room.id} value={room.id}>
                    Room {room.number} · {room.roomTypeName}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex h-8 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2.5 transition focus-within:border-[#1a4468] focus-within:bg-white">
              <span className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort guests"
                className="cursor-pointer bg-transparent text-[10.5px] font-semibold text-ink outline-none"
              >
                <option value="default">Suggested</option>
                <option value="recent">Latest stay</option>
                <option value="name">Name A–Z</option>
                <option value="spend">Highest spend</option>
                <option value="stays">Most stays</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {guests.length === 0 ? (
        <div className="mt-3 rounded-[24px] border border-dashed border-[#0e283e]/18 bg-white/75 px-5 py-12 text-center sm:py-16">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0e283e]/8 text-[#173e5e]">
            <Users className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="mt-3 font-display text-[21px] font-semibold text-ink">
            No guests yet
          </p>
          <p className="mx-auto mt-1.5 max-w-[380px] text-[12.5px] leading-relaxed text-ink-muted">
            Guest profiles will appear here automatically after a booking is
            confirmed on the website.
          </p>
        </div>
      ) : filteredGuests.length === 0 ? (
        <div className="mt-3 rounded-[24px] border border-dashed border-[#0e283e]/18 bg-white/75 px-5 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0e283e]/8 text-[#173e5e]">
            <Search className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <p className="mt-3 font-display text-[19px] font-semibold text-ink">
            No matching guests
          </p>
          <p className="mx-auto mt-1.5 max-w-[340px] text-[12px] leading-relaxed text-ink-muted">
            Try a different name, email, stay date, or status filter.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="no-scrollbar mt-3 overflow-hidden rounded-[20px] border border-[#0e283e]/8 bg-white shadow-[0_8px_24px_rgba(14,40,62,0.05)] lg:max-h-[calc(100dvh-232px)] lg:overflow-y-auto">
          <div className="hidden border-b border-[#0e283e]/8 bg-[#fbf9f5] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.05fr)_minmax(0,1.25fr)_108px] md:items-center md:gap-3">
            <span>Guest</span>
            <span>Contact</span>
            <span>Stay history</span>
            <span className="text-right">Status</span>
          </div>

          <div className="divide-y divide-[#0e283e]/8">
            {filteredGuests.map((guest) => {
              const focusStay = guest.focusBooking?.stay
              const stayLabel =
                guest.status === 'past' ? 'Last stay' : 'Next stay'

              return (
                <button
                  key={guest.key}
                  type="button"
                  onClick={() => setSelectedGuestKey(guest.key)}
                  aria-label={`View guest profile for ${guest.fullName}`}
                  className="group grid w-full cursor-pointer grid-cols-1 gap-2 px-3 py-2.5 text-left transition hover:bg-[#faf8f3] focus-visible:bg-[#faf8f3] focus-visible:outline-none md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.05fr)_minmax(0,1.25fr)_108px] md:items-center md:gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#102c44] text-[11px] font-bold text-[#e8ce9c]">
                      {guest.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-[12.5px] font-bold leading-tight text-ink">
                          {guest.fullName}
                        </p>
                        {guest.isReturning && (
                          <span className="inline-flex items-center rounded-full border border-[#ecd3a0] bg-[#fdf3df] px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-[#9a6515]">
                            Returning
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-ink-muted">
                        {guest.email || 'No email'}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0 md:pl-0">
                    <p className="text-[11px] font-semibold leading-tight text-ink">
                      {guest.mobile ? `+91 ${guest.mobile}` : '—'}
                    </p>
                    <p className="mt-0.5 truncate text-[9.5px] text-ink-muted">
                      {[guest.city, guest.state].filter(Boolean).join(', ') ||
                        '—'}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold leading-tight text-ink">
                      {guest.stays} {guest.stays === 1 ? 'stay' : 'stays'} ·{' '}
                      {guest.nights} {guest.nights === 1 ? 'night' : 'nights'}
                    </p>
                    <p className="mt-0.5 truncate text-[9.5px] text-ink-muted">
                      {focusStay
                        ? `${stayLabel} · ${formatDisplayDate(
                            focusStay.checkIn,
                          )} – ${formatDisplayDate(focusStay.checkOut)}`
                        : '—'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 md:justify-end">
                    <GuestStatusPill status={guest.status} />
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted transition group-hover:translate-x-0.5">
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {selectedGuest && (
        <GuestDetailDrawer guest={selectedGuest} onClose={closeDrawer} />
      )}
    </section>
  )
}
