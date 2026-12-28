import { useState } from 'react'
import { ArrowRightIcon, CalendarIcon, UserIcon } from './Icons'

const GUEST_OPTIONS = [
  '1 Adult',
  '2 Adults',
  '2 Adults, 1 Child',
  '3 Adults',
  '4 Adults',
  '5 Adults',
  '6 Adults',
]

function formatShortDate(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

export default function HeroBookingBar({ onSubmit }) {
  const [activeTab, setActiveTab] = useState('book')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('2 Adults')
  const [feedback, setFeedback] = useState(null)

  const handleAction = (e) => {
    e.preventDefault()
    const payload = { mode: activeTab, checkIn, checkOut, guests }
    onSubmit?.(payload)

    const summary =
      checkIn && checkOut
        ? `${formatShortDate(checkIn)} – ${formatShortDate(checkOut)} · ${guests}`
        : `${guests} · Select dates to confirm`

    setFeedback(
      activeTab === 'book'
        ? `Ready to book: ${summary}`
        : `Checking availability for ${summary}`,
    )
    window.clearTimeout(window.__joysstayToastTimer)
    window.__joysstayToastTimer = window.setTimeout(() => setFeedback(null), 3600)
  }

  return (
    <div className="relative z-20 w-full max-w-[680px]">
      <form
        onSubmit={handleAction}
        className="rounded-[26px] border border-[#e8ce9c]/18 bg-[#143048]/92 p-3.5 shadow-[0_24px_55px_rgba(9,25,40,0.34)] backdrop-blur-md sm:p-4"
      >
        {/* Tabs */}
        <div className="mb-3 flex items-center gap-2.5 px-0.5">
          <button
            type="button"
            onClick={() => setActiveTab('book')}
            className={`cursor-pointer rounded-full px-5 py-2 text-[13px] font-semibold transition-all duration-200 sm:text-[14px] ${
              activeTab === 'book'
                ? 'bg-[#fbf9f5] text-[#0e283e] shadow-sm'
                : 'bg-white/10 text-white/85 hover:bg-white/18'
            }`}
          >
            Book Your Stay
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('availability')}
            className={`cursor-pointer rounded-full px-5 py-2 text-[13px] font-medium transition-all duration-200 sm:text-[14px] ${
              activeTab === 'availability'
                ? 'bg-[#fbf9f5] text-[#0e283e] shadow-sm'
                : 'bg-white/10 text-white/85 hover:bg-white/18'
            }`}
          >
            Check Availability
          </button>
        </div>

        {/* Inner Cream Booking Pill Bar */}
        <div className="grid grid-cols-1 items-center gap-2 rounded-[20px] bg-[#fbf9f5] p-2 shadow-inner sm:grid-cols-[1fr_1fr_1fr_auto] sm:gap-0 sm:rounded-full sm:py-2 sm:pl-4 sm:pr-2">
          {/* Check In */}
          <label className="group relative flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-forest/5 sm:border-r sm:border-[#0e283e]/12 sm:py-1">
            <CalendarIcon className="h-[19px] w-[19px] shrink-0 text-[#1b3a54]" />
            <div className="flex min-w-0 flex-col">
              <span className="text-[12px] font-bold leading-tight text-[#142330]">
                Check In
              </span>
              <span className={`truncate text-[12.5px] leading-snug ${checkIn ? 'font-medium text-forest' : 'text-[#626f7a]'}`}>
                {formatShortDate(checkIn) || 'Select date'}
              </span>
            </div>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => {
                const next = e.target.value
                setCheckIn(next)
                if (checkOut && next && checkOut < next) setCheckOut('')
              }}
              aria-label="Check In date"
              className="hero-date-input absolute inset-0 h-full w-full opacity-0"
            />
          </label>

          {/* Check Out */}
          <label className="group relative flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-forest/5 sm:border-r sm:border-[#0e283e]/12 sm:pl-4 sm:py-1">
            <CalendarIcon className="h-[19px] w-[19px] shrink-0 text-[#1b3a54]" />
            <div className="flex min-w-0 flex-col">
              <span className="text-[12px] font-bold leading-tight text-[#142330]">
                Check Out
              </span>
              <span className={`truncate text-[12.5px] leading-snug ${checkOut ? 'font-medium text-forest' : 'text-[#626f7a]'}`}>
                {formatShortDate(checkOut) || 'Select date'}
              </span>
            </div>
            <input
              type="date"
              value={checkOut}
              min={checkIn || undefined}
              onChange={(e) => setCheckOut(e.target.value)}
              aria-label="Check Out date"
              className="hero-date-input absolute inset-0 h-full w-full opacity-0"
            />
          </label>

          {/* Guests */}
          <label className="relative flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-forest/5 sm:pl-4 sm:py-1">
            <UserIcon className="h-[19px] w-[19px] shrink-0 text-[#1b3a54]" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-[12px] font-bold leading-tight text-[#142330]">
                Guests
              </span>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                aria-label="Number of guests"
                className="cursor-pointer appearance-none bg-transparent pr-2 text-[12.5px] font-medium text-[#46535f] outline-none"
              >
                {GUEST_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </label>

          {/* CTA Button */}
          <button
            type="submit"
            className="group flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1a4468] px-5 py-3 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(14,40,62,0.25)] transition-all duration-200 hover:bg-[#12324d] active:scale-[0.98] sm:px-6 sm:py-3.5"
          >
            <span>{activeTab === 'book' ? 'Book Room' : 'Check Now'}</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </form>

      {/* Lightweight feedback pill */}
      {feedback && (
        <div
          role="status"
          className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-sage/30 bg-forest/92 px-4 py-1.5 text-[12.5px] font-medium text-sage shadow-lg backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  )
}

