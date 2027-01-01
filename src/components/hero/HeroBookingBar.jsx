import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GuestsPopover from './GuestsPopover'
import { ArrowRightIcon, BedIcon, CalendarIcon } from './Icons'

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
  const navigate = useNavigate()
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState({ adults: 2, children: 0 })
  const [feedback, setFeedback] = useState(null)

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

    if (checkIn && checkOut && checkOut <= checkIn) {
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
      adults: String(guests.adults),
      children: String(guests.children),
    })
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)
    navigate(`/rooms?${params.toString()}`)
  }

  return (
    <div className="relative z-40 w-full">
      <form
        onSubmit={handleAction}
        className="grid h-[78px] w-full grid-cols-[1fr_auto_1fr_auto_0.95fr_auto] items-center rounded-full border border-[#0a2540]/6 bg-white py-1.5 pl-2.5 pr-2 shadow-[0_24px_56px_rgba(3,18,34,0.32)]"
      >
        {/* Check In */}
        <label className="group relative flex h-[62px] cursor-pointer items-center gap-3 rounded-full pl-4 pr-5 transition-colors hover:bg-[#f5f8fb]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef3f8] text-[#0c2a4a] transition-colors group-hover:bg-[#e3ecf5]">
            <CalendarIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[12.5px] font-medium leading-tight text-[#5a6c7e]">
              Check In
            </span>
            <span className="mt-0.5 truncate text-[16.5px] font-semibold leading-tight text-[#08223d]">
              {formatShortDate(checkIn) || 'Select date'}
            </span>
          </div>
          <ChevronDown className="h-[17px] w-[17px] shrink-0 text-[#0c2a4a]" />
          <input
            type="date"
            value={checkIn}
            onChange={(e) => {
              const next = e.target.value
              setCheckIn(next)
              if (checkOut && next && checkOut < next) setCheckOut('')
              setFeedback(null)
            }}
            aria-label="Check In date"
            className="hero-date-input absolute inset-0 h-full w-full opacity-0"
          />
        </label>

        <span aria-hidden="true" className="h-9 w-px bg-[#0b2139]/12" />

        {/* Check Out */}
        <label className="group relative flex h-[62px] cursor-pointer items-center gap-3 rounded-full pl-5 pr-5 transition-colors hover:bg-[#f5f8fb]">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef3f8] text-[#0c2a4a] transition-colors group-hover:bg-[#e3ecf5]">
            <CalendarIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[12.5px] font-medium leading-tight text-[#5a6c7e]">
              Check Out
            </span>
            <span className="mt-0.5 truncate text-[16.5px] font-semibold leading-tight text-[#08223d]">
              {formatShortDate(checkOut) || 'Select date'}
            </span>
          </div>
          <ChevronDown className="h-[17px] w-[17px] shrink-0 text-[#0c2a4a]" />
          <input
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(e) => {
              setCheckOut(e.target.value)
              setFeedback(null)
            }}
            aria-label="Check Out date"
            className="hero-date-input absolute inset-0 h-full w-full opacity-0"
          />
        </label>

        <span aria-hidden="true" className="h-9 w-px bg-[#0b2139]/12" />

        {/* Guests Popover (opens above bar) */}
        <GuestsPopover value={guests} onChange={setGuests} variant="hero" />

        {/* Prominent Champagne-Gold CTA */}
        <button
          type="submit"
          className="group ml-1.5 flex h-[62px] min-w-[218px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-[#f6d686] to-[#e6b64c] px-7 text-[16.5px] font-semibold whitespace-nowrap text-[#08233f] shadow-[0_10px_22px_rgba(230,182,76,0.34)] transition-all duration-200 hover:from-[#f8de9c] hover:to-[#ecc15e] active:scale-[0.985]"
        >
          <BedIcon className="h-[19px] w-[19px] shrink-0 text-[#08233f]" />
          <span>Book Room</span>
          <ArrowRightIcon className="h-[18px] w-[18px] shrink-0 text-[#08233f] transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </form>

      {/* Lightweight validation feedback pill — absolutely positioned so layout never shifts */}
      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`absolute left-1/2 top-[calc(100%+12px)] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border px-5 py-2 text-[13.5px] font-medium whitespace-nowrap shadow-xl backdrop-blur-md ${
            feedback.tone === 'error'
              ? 'border-[#fda29b]/50 bg-[#7a271a]/94 text-[#fee4e2]'
              : 'border-white/25 bg-[#082442]/94 text-white'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              feedback.tone === 'error' ? 'bg-[#fda29b]' : 'bg-[#f2cf78]'
            }`}
          />
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  )
}
