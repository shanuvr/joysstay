import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GuestsPopover from './GuestsPopover'
import { ArrowRightIcon, CalendarIcon } from './Icons'

function formatShortDate(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

function getNightCount(start, end) {
  if (!start || !end || end <= start) return 0
  const s = new Date(`${start}T00:00:00`)
  const e = new Date(`${end}T00:00:00`)
  return Math.round((e - s) / 86400000)
}

export default function HeroBookingBar({ onSubmit }) {
  const navigate = useNavigate()
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState({ adults: 2, children: 0 })
  const [feedback, setFeedback] = useState(null)

  const nights = getNightCount(checkIn, checkOut)

  const showFeedback = (message, tone = 'info') => {
    setFeedback({ message, tone })
    window.clearTimeout(window.__joysstayToastTimer)
    window.__joysstayToastTimer = window.setTimeout(
      () => setFeedback(null),
      3600,
    )
  }

  const handleAction = (e) => {
    e.preventDefault()

    if (!checkIn || !checkOut) {
      showFeedback('Please select your check-in and check-out dates.', 'error')
      return
    }
    if (checkOut <= checkIn) {
      showFeedback('Check-out must be after check-in.', 'error')
      return
    }

    const payload = {
      mode: 'book',
      checkIn,
      checkOut,
      ...guests,
    }
    onSubmit?.(payload)
    setFeedback(null)
    window.clearTimeout(window.__joysstayToastTimer)
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      adults: String(guests.adults),
      children: String(guests.children),
    })
    navigate(`/rooms?${params.toString()}`)
  }

  return (
    <div className="relative z-40 w-full max-w-[680px]">
      <div className="rounded-[27.5px] bg-gradient-to-br from-[#e2c693]/75 via-[#9cc0df]/55 to-white/25 p-[1.5px] shadow-[0_26px_60px_rgba(4,16,28,0.46),0_0_24px_rgba(156,192,223,0.14)]">
        <form
          onSubmit={handleAction}
          className="relative flex min-h-[144px] flex-col justify-between rounded-[26px] bg-gradient-to-br from-[#1b4366] via-[#14334e] to-[#0e263c] px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md sm:px-5 sm:py-4"
        >
        {/* Top Row — clean title + frosted rate pill */}
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex items-baseline gap-2.5">
            <p className="font-display text-[19px] font-medium leading-none tracking-[-0.01em] text-white">
              {nights > 0
                ? `${nights} ${nights === 1 ? 'night' : 'nights'} selected`
                : 'Book your stay'}
            </p>
            {nights === 0 && (
              <span className="hidden text-[11.5px] font-medium text-white/62 sm:inline">
                Direct rates
              </span>
            )}
          </div>

          <span className="inline-flex items-baseline gap-1 rounded-full border border-white/18 bg-white/10 px-3 py-1 text-[11.5px] font-medium text-white/80 tabular-nums">
            From <b className="font-semibold text-white">₹1,615</b> / night
          </span>
        </div>

        {/* Crisp White Pill Bar — soft blue icon chips + razor hairlines + luminous blue CTA */}
        <div className="mt-3 grid grid-cols-1 items-center gap-2 rounded-[20px] bg-white p-2 shadow-[0_14px_30px_rgba(4,14,24,0.28)] sm:grid-cols-[1fr_auto_1fr_auto_1.15fr_auto] sm:gap-0 sm:rounded-full sm:p-1.5">
          {/* Check In */}
          <label className="group relative flex cursor-pointer items-center gap-2.5 rounded-full px-2.5 py-2 transition-colors hover:bg-[#f2f6fa] sm:py-1.5 sm:pl-2 sm:pr-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ebf2f8] text-[#174266] transition-colors group-hover:bg-[#dde9f5]">
              <CalendarIcon className="h-[17px] w-[17px]" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-[9.5px] font-bold uppercase leading-tight tracking-[0.1em] text-[#5c7082]">
                Check In
              </span>
              <span
                className={`truncate text-[13px] leading-snug ${
                  checkIn
                    ? 'font-semibold text-[#0e283e]'
                    : 'font-medium text-[#526577]'
                }`}
              >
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

          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-[#0e283e]/12 sm:block"
          />

          {/* Check Out */}
          <label className="group relative flex cursor-pointer items-center gap-2.5 rounded-full px-2.5 py-2 transition-colors hover:bg-[#f2f6fa] sm:py-1.5 sm:pl-2.5 sm:pr-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ebf2f8] text-[#174266] transition-colors group-hover:bg-[#dde9f5]">
              <CalendarIcon className="h-[17px] w-[17px]" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-[9.5px] font-bold uppercase leading-tight tracking-[0.1em] text-[#5c7082]">
                Check Out
              </span>
              <span
                className={`truncate text-[13px] leading-snug ${
                  checkOut
                    ? 'font-semibold text-[#0e283e]'
                    : 'font-medium text-[#526577]'
                }`}
              >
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

          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-[#0e283e]/12 sm:block"
          />

          {/* Guests Popover */}
          <GuestsPopover value={guests} onChange={setGuests} />

          {/* Luminous Steel-Blue CTA */}
          <button
            type="submit"
            className="group flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-gradient-to-r from-[#1f5785] to-[#123857] px-5 py-3 text-[13.5px] font-semibold whitespace-nowrap text-white shadow-[0_8px_22px_rgba(20,62,96,0.4)] transition-all duration-200 hover:from-[#2669a0] hover:to-[#18486f] active:scale-[0.98] sm:ml-1.5 sm:min-w-[144px] sm:px-6 sm:py-3.5"
          >
            <span>Book Room</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
        </form>
      </div>

      {/* Lightweight feedback pill */}
      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`mt-2.5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[12.5px] font-medium shadow-lg backdrop-blur-md ${
            feedback.tone === 'error'
              ? 'border-[#fda29b]/40 bg-[#7a271a]/92 text-[#fee4e2]'
              : 'border-white/20 bg-forest/92 text-white'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              feedback.tone === 'error' ? 'bg-[#fda29b]' : 'bg-white'
            }`}
          />
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  )
}
