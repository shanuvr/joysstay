import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Loader2,
  Mail,
  Phone,
  Search,
  SearchX,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../components/sections/Footer'
import { BOOKINGS_STORAGE_KEY, SAMPLE_BOOKINGS } from '../data/adminRooms'
import { ROOMS } from '../data/rooms'
import {
  computePricing,
  formatGuestBreakdown,
  formatINR,
  formatLongDate,
  getNights,
  todayISO,
} from '../utils/booking'
import { downloadBookingPdf } from '../utils/bookingPdf'

function normalizeMobile(value) {
  return String(value || '')
    .replace(/\D/g, '')
    .slice(-10)
}

function loadAllBookings() {
  let stored = []
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (Array.isArray(parsed)) stored = parsed
  } catch {
    stored = []
  }

  // Merge user-created localStorage bookings with seeded sample bookings (deduped by id)
  const byId = new Map()
  for (const item of SAMPLE_BOOKINGS) {
    if (item?.id) byId.set(item.id, item)
  }
  for (const item of stored) {
    if (item?.id) byId.set(item.id, item)
  }
  return Array.from(byId.values())
}

function enrichBooking(booking) {
  const roomId = booking.stay?.room?.id || booking.stay?.roomId
  const catalogRoom = ROOMS.find((room) => room.id === roomId)
  const mergedRoom = {
    ...catalogRoom,
    ...(booking.stay?.room || {}),
    image: booking.stay?.room?.image || catalogRoom?.image || '',
    bed: booking.stay?.room?.bed || catalogRoom?.bed || 'Room',
    name: booking.stay?.room?.name || catalogRoom?.name || 'Room',
    price: booking.stay?.room?.price ?? catalogRoom?.price ?? 0,
  }

  const checkIn = booking.stay?.checkIn || ''
  const checkOut = booking.stay?.checkOut || ''
  const nights = booking.stay?.nights || getNights(checkIn, checkOut)
  const guests = booking.stay?.guests || { adults: 2, children: 0 }
  const pricing =
    booking.pricing && typeof booking.pricing.total === 'number'
      ? booking.pricing
      : computePricing(mergedRoom, nights)

  return {
    ...booking,
    guest: {
      firstName: booking.guest?.firstName || '',
      lastName: booking.guest?.lastName || '',
      email: booking.guest?.email || '',
      country: booking.guest?.country || 'India',
      address: booking.guest?.address || '',
      city: booking.guest?.city || '',
      state: booking.guest?.state || '',
      pincode: booking.guest?.pincode || '',
      arrivalTime: booking.guest?.arrivalTime || '',
      requests: booking.guest?.requests || '',
    },
    stay: {
      ...booking.stay,
      checkIn,
      checkOut,
      nights,
      guests,
      room: mergedRoom,
    },
    pricing,
    payment: booking.payment || 'Pay at check-in',
  }
}

function getBookingStatus(booking) {
  const today = todayISO()
  const { checkIn, checkOut } = booking.stay
  if (checkOut && checkOut <= today) {
    return {
      label: 'Completed',
      icon: CheckCircle2,
      className: 'border-[#0e283e]/12 bg-[#f1f4f8] text-[#4b5c6b]',
    }
  }
  if (checkIn && checkOut && checkIn <= today && today < checkOut) {
    return {
      label: 'Checked In',
      icon: Clock,
      className: 'border-[#1f7a4c]/25 bg-[#e7f5ed] text-[#145e39]',
    }
  }
  return {
    label: 'Upcoming',
    icon: CalendarDays,
    className: 'border-[#e6b64c]/45 bg-[#fdf5e2] text-[#7c5c19]',
  }
}

function BookingCard({ booking }) {
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const status = getBookingStatus(booking)
  const StatusIcon = status.icon
  const fullName = `${booking.guest.firstName} ${booking.guest.lastName}`.trim() || 'Guest'
  const { room, checkIn, checkOut, nights, guests } = booking.stay

  const handleDownload = async () => {
    setDownloading(true)
    setDownloadError('')
    try {
      await downloadBookingPdf(booking)
    } catch {
      setDownloadError('Could not generate receipt. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <article className="overflow-hidden rounded-[22px] border border-[#0e283e]/10 bg-white shadow-[0_14px_34px_rgba(14,40,62,0.06)] transition-shadow hover:shadow-[0_18px_44px_rgba(14,40,62,0.1)]">
      <div className="flex flex-col sm:flex-row">
        {/* Room thumbnail */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-cream-soft sm:aspect-auto sm:w-[210px] md:w-[230px]">
          {room.image ? (
            <img
              src={room.image}
              alt={room.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[140px] w-full items-center justify-center text-ink-muted">
              <BedDouble className="h-8 w-8" />
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-[#082442]/88 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white backdrop-blur-sm">
            {booking.id}
          </span>
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[20px] font-semibold leading-snug text-ink">
                  {room.name}
                </h3>
                <p className="mt-0.5 text-[12.5px] font-medium text-ink-muted">
                  Booked by <span className="font-semibold text-ink">{fullName}</span>
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${status.className}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {status.label}
              </span>
            </div>

            {/* Stay grid */}
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-[#0e283e]/8 bg-[#faf8f4] p-3 text-[12px] sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  Check-In
                </p>
                <p className="mt-0.5 font-semibold text-ink">
                  {checkIn ? formatLongDate(checkIn) : '—'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  Check-Out
                </p>
                <p className="mt-0.5 font-semibold text-ink">
                  {checkOut ? formatLongDate(checkOut) : '—'}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
                  Stay
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                  <Users className="h-3.5 w-3.5 text-[#1a4468]" />
                  <span>
                    {nights} {nights === 1 ? 'night' : 'nights'} · {formatGuestBreakdown(guests)}
                  </span>
                </p>
              </div>
            </div>

            {/* Secondary meta row */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#1a4468]" />
                +91 {normalizeMobile(booking.mobile)}
              </span>
              {booking.guest.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#1a4468]" />
                  {booking.guest.email}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[#1a4468]" />
                {booking.payment}
              </span>
            </div>
          </div>

          {/* Footer: total + receipt button */}
          <div className="mt-4 flex flex-col gap-3 border-t border-[#0e283e]/8 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Total Amount <span className="normal-case font-normal">(incl. 12% GST)</span>
              </p>
              <p className="text-[20px] font-bold leading-tight text-[#082442] tabular-nums">
                {formatINR(booking.pricing.total)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/rooms#room-${room.id || ''}`}
                className="inline-flex items-center justify-center rounded-full border border-[#0e283e]/16 bg-white px-4 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:border-[#0e283e]/35 hover:bg-[#faf8f4]"
              >
                Book Again
              </Link>
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#f6d686] to-[#e6b64c] px-5 py-2 text-[12.5px] font-semibold text-[#08233f] shadow-[0_6px_16px_rgba(230,182,76,0.28)] transition-all hover:from-[#f8de9c] hover:to-[#ecc15e] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
              >
                {downloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Preparing PDF...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Download Receipt
                  </>
                )}
              </button>
            </div>
          </div>

          {downloadError && (
            <p role="alert" className="mt-2 text-[12px] font-medium text-[#b42318]">
              {downloadError}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}

export default function FindBookingPage() {
  const [phoneInput, setPhoneInput] = useState('')
  const [searchedPhone, setSearchedPhone] = useState('')
  const [inputError, setInputError] = useState('')
  const [allBookings, setAllBookings] = useState(() => loadAllBookings())

  const results = useMemo(() => {
    if (!searchedPhone) return []
    return allBookings
      .filter((item) => normalizeMobile(item.mobile) === searchedPhone)
      .map(enrichBooking)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
  }, [allBookings, searchedPhone])

  const handleSubmit = (event) => {
    event.preventDefault()
    const digits = normalizeMobile(phoneInput)
    if (digits.length < 10) {
      setInputError('Please enter a valid 10-digit mobile number.')
      return
    }
    setInputError('')
    setAllBookings(loadAllBookings())
    setSearchedPhone(digits)
  }

  const handleClear = () => {
    setPhoneInput('')
    setSearchedPhone('')
    setInputError('')
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#0e283e]/8 bg-cream/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1536px] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-10 xl:px-14">
          <Link to="/" className="flex items-center">
            <img
              src="/pictures/joysstay-logo-blue.png"
              alt="JoysStay — Comfort Stay Always"
              className="h-9 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/rooms"
              className="hidden rounded-full border border-[#0e283e]/15 bg-white px-4 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:border-forest hover:text-forest sm:inline-flex"
            >
              Browse Rooms
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0e283e]/15 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
        <div className="mx-auto max-w-[920px]">
          {/* Intro */}
          <div className="text-center">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a8843f]">
              <span className="h-px w-6 bg-[#a8843f]/60" />
              Guest Self-Service
              <span className="h-px w-6 bg-[#a8843f]/60" />
            </p>
            <h1 className="mt-2.5 font-display text-[32px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[42px]">
              Find My Booking
            </h1>
            <p className="mx-auto mt-2.5 max-w-[520px] text-[14.5px] leading-relaxed text-ink-muted">
              Enter the 10-digit mobile number used during your reservation to view
              all booking details and download your receipt anytime.
            </p>
          </div>

          {/* Search Bar Card */}
          <div className="mx-auto mt-7 max-w-[620px]">
            <form
              onSubmit={handleSubmit}
              className="moving-border-bar rounded-[22px] bg-white p-2 shadow-[0_18px_46px_rgba(14,40,62,0.09)]"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <label className="relative flex flex-1 items-center gap-2.5 rounded-full bg-[#f6f8fb] px-4 py-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#1a4468]" />
                  <span className="shrink-0 text-[13.5px] font-semibold text-ink-muted">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phoneInput}
                    onChange={(event) => {
                      const next = event.target.value.replace(/[^\d\s+-]/g, '')
                      setPhoneInput(next)
                      if (inputError) setInputError('')
                    }}
                    placeholder="Enter 10-digit mobile number"
                    aria-label="Mobile number"
                    className="w-full min-w-0 bg-transparent text-[14.5px] font-semibold text-ink placeholder:font-normal placeholder:text-ink-muted/70 outline-none"
                  />
                  {phoneInput && (
                    <button
                      type="button"
                      onClick={handleClear}
                      aria-label="Clear mobile number"
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted hover:bg-[#0e283e]/8 hover:text-ink"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </label>

                <button
                  type="submit"
                  className="inline-flex h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#082442] px-6 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_rgba(8,36,66,0.22)] transition-colors hover:bg-[#10345a] active:scale-[0.98]"
                >
                  <Search className="h-4 w-4" />
                  Find Booking
                </button>
              </div>
            </form>

            {inputError && (
              <p
                role="alert"
                className="mt-2.5 text-center text-[12.5px] font-medium text-[#b42318]"
              >
                {inputError}
              </p>
            )}
          </div>

          {/* Results */}
          {searchedPhone && (
            <section className="mt-10" aria-live="polite">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#0e283e]/10 pb-3">
                <p className="text-[13.5px] font-semibold text-ink">
                  {results.length}{' '}
                  {results.length === 1 ? 'booking' : 'bookings'} found for{' '}
                  <span className="text-[#1a4468]">+91 {searchedPhone}</span>
                </p>
                <button
                  type="button"
                  onClick={handleClear}
                  className="cursor-pointer text-[12.5px] font-semibold text-ink-muted underline underline-offset-2 hover:text-ink"
                >
                  Search another number
                </button>
              </div>

              {results.length > 0 ? (
                <div className="space-y-4">
                  {results.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              ) : (
                <div className="rounded-[24px] border border-[#0e283e]/10 bg-white px-6 py-12 text-center shadow-[0_12px_30px_rgba(14,40,62,0.05)]">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4f6f9] text-[#1a4468]">
                    <SearchX className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 font-display text-[22px] font-semibold text-ink">
                    No bookings found
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-[400px] text-[13.5px] text-ink-muted">
                    We couldn&apos;t find any reservations linked to +91{' '}
                    {searchedPhone}. Double-check the number or reach our front desk
                    for help.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    <Link
                      to="/rooms"
                      className="inline-flex items-center justify-center rounded-full bg-[#082442] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#10345a]"
                    >
                      Browse Rooms
                    </Link>
                    <a
                      href="tel:+918078882254"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0e283e]/16 bg-white px-5 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-[#0e283e]/35"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      +91 80788 82254
                    </a>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

