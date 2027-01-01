import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GuestsPopover from './GuestsPopover'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BedIcon,
  CalendarIcon,
  CloseIcon,
  MenuIcon,
  PhoneIcon,
} from './Icons'
import Sprig from './Sprig'

// Positions are pixels on a 390px-wide phone canvas, scaled to fit.
const W = 390
const H = 486
const SLIDES = [
  '/pictures/room1/room1-front.png',
  '/pictures/room2/room2-front.png',
  '/pictures/room3/room3-front.png',
  '/pictures/room4/room4-front.png',
  '/pictures/room5/room5-front.png',
]
const MOBILE_NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Rooms', href: '/rooms' },
  { label: 'Amenities', href: '#amenities' },
  { label: 'Find My Booking', href: '/find-booking' },
  { label: 'About', href: '#about' },
]

// Full-bleed rounded arch room frame tucked under the navy wave and cream bottom sweep
const PHOTO_ARCH_MOBILE =
  'M172,486 L172,140 C172,82 208,66 270,66 L390,62 L390,486 Z'

const NAVY_WAVE_MOBILE =
  'M0,0 H198 C210,36 226,64 214,114 C196,178 168,236 202,290 C236,342 326,356 390,340 V418 C320,400 246,422 182,448 C118,472 52,462 0,432 Z'

const CREAM_BOTTOM_WAVE_MOBILE =
  'M0,434 C54,464 118,474 184,448 C246,424 316,404 390,420 V486 H0 Z'

const GOLD_RIBBON_TOP_MOBILE =
  'M196,0 C208,36 224,64 212,114 C228,64 214,34 202,0 Z'

const GOLD_RIBBON_BOTTOM_MOBILE =
  'M0,426 C54,458 118,468 184,444 C118,472 52,464 0,434 Z'

const at = (left, top, extra) => ({ position: 'absolute', left, top, ...extra })

function DateField({ label, value, min, onChange }) {
  return (
    <label className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 border-r border-[#0b2139]/12 px-2">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef3f8] text-[#0c2a4a]">
        <CalendarIcon className="h-[13px] w-[13px]" />
      </span>
      <span className="min-w-0 whitespace-nowrap leading-[12px]">
        <span className="block text-[8.5px] font-medium text-[#5a6c7e]">{label}</span>
        <span className="block text-[9.5px] font-semibold text-[#08223d]">
          {value ? value.split('-').reverse().slice(0, 2).join('/') : 'Select date'}
        </span>
      </span>
      <input
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="hero-date-input absolute inset-0 w-full opacity-0"
      />
    </label>
  )
}

export default function HeroMobile() {
  const navigate = useNavigate()
  const box = useRef(null)
  const [scale, setScale] = useState(1)
  const [active, setActive] = useState(0)
  const [menu, setMenu] = useState(false)
  const [activeLink, setActiveLink] = useState('Home')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState({ adults: 2, children: 0 })
  const [bookingError, setBookingError] = useState('')

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!menu) return undefined
    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenu(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menu])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActive((i) => (i + 1) % SLIDES.length)
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [active])

  const go = (step) => setActive((i) => (i + step + SLIDES.length) % SLIDES.length)

  const handleMobileNav = (label, href, event) => {
    setActiveLink(label)
    setMenu(false)
    if (href?.startsWith('/')) {
      event?.preventDefault()
      navigate(href)
    }
  }

  const handleBook = () => {
    if (checkIn && checkOut && checkOut <= checkIn) {
      setBookingError('Check-out must be after check-in')
      return
    }
    setBookingError('')
    const params = new URLSearchParams({
      adults: String(guests.adults),
      children: String(guests.children),
    })
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)
    navigate(`/rooms?${params.toString()}`)
  }

  return (
    <section id="home" className="w-full overflow-hidden bg-cream">
      <div ref={box} className="relative mx-auto max-w-[560px]" style={{ height: H * scale }}>
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{ width: W, height: H, transform: `scale(${scale})` }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="pointer-events-none absolute inset-0">
            <defs>
              <clipPath id="hero-photo-mobile">
                <path d={PHOTO_ARCH_MOBILE} />
              </clipPath>
              <linearGradient id="navy-wave-mobile" x1="0%" y1="0%" x2="88%" y2="100%">
                <stop offset="0%" stopColor="#0b2b4c" />
                <stop offset="55%" stopColor="#061e38" />
                <stop offset="100%" stopColor="#041529" />
              </linearGradient>
              <linearGradient id="gold-ribbon-top-m" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5d98e" />
                <stop offset="100%" stopColor="#dfb052" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gold-ribbon-bot-m" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f2ce78" />
                <stop offset="100%" stopColor="#e2b453" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* 1. Right-side rounded arch photo */}
            <g clipPath="url(#hero-photo-mobile)">
              {SLIDES.map((src, i) => (
                <image
                  key={src}
                  href={src}
                  x="172"
                  y="60"
                  width="224"
                  height="390"
                  preserveAspectRatio="xMidYMid slice"
                  style={{ opacity: i === active ? 1 : 0, transition: 'opacity 650ms' }}
                />
              ))}
            </g>

            {/* 2. Navy wave & subtle gold ribbon highlights */}
            <path fill="url(#navy-wave-mobile)" d={NAVY_WAVE_MOBILE} />
            <path fill="url(#gold-ribbon-top-m)" d={GOLD_RIBBON_TOP_MOBILE} />
            <path fill="url(#gold-ribbon-bot-m)" d={GOLD_RIBBON_BOTTOM_MOBILE} />

            {/* 3. Seamless cream bottom sweep */}
            <path fill="#faf6f0" d={CREAM_BOTTOM_WAVE_MOBILE} />

            {/* 4. Soft blurred foliage */}
            <Sprig x={402} y={4} angle={158} size={0.34} tone="lush" />
            <Sprig x={-6} y={48} angle={46} size={0.26} tone="lush" />
          </svg>

          {/* Hero Copy */}
          <div style={at(18, 76)} className="flex items-center gap-2">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#e8c675]">
              Boutique Rental Home
            </p>
            <span aria-hidden="true" className="h-px w-[24px] bg-[#e8c675]/75" />
          </div>
          <h1 style={at(18, 96)} className="whitespace-nowrap font-display text-[32px] font-medium leading-[34px] text-white">
            A Peaceful
            <br />
            Stay in
            <br />
            <span className="text-[#f2cf78]">Comfort</span>
          </h1>
          <p style={at(18, 210, { width: 146 })} className="text-[11px] leading-[16.5px] text-white/86">
            A cozy rental home where thoughtful design meets genuine warm hospitality.
          </p>

          {/* Slider Arrows */}
          <button
            type="button"
            aria-label="Next slide"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              go(1)
            }}
            style={at(352, 168, { width: 30, height: 30 })}
            className="z-30 flex cursor-pointer items-center justify-center rounded-full bg-[#082442] text-white shadow-sm active:scale-95"
          >
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              go(-1)
            }}
            style={at(352, 204, { width: 30, height: 30 })}
            className="z-30 flex cursor-pointer items-center justify-center rounded-full border border-[#0a2540]/10 bg-white text-[#082442] shadow-sm active:scale-95"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>

          {/* Prominent Floating White Booking Card (no dark outer box) */}
          <div
            id="hero-booking-anchor"
            style={at(12, 286, { width: 366 })}
            className="z-40 rounded-[24px] border border-[#0a2540]/6 bg-white p-2.5 shadow-[0_20px_48px_rgba(3,18,34,0.3)]"
          >
            <div className="flex h-[46px] items-center rounded-full bg-[#f8fafc] px-0.5 text-[#08223d]">
              <DateField
                label="Check In"
                value={checkIn}
                onChange={(value) => {
                  setCheckIn(value)
                  setBookingError('')
                }}
              />
              <DateField
                label="Check Out"
                value={checkOut}
                min={checkIn}
                onChange={(value) => {
                  setCheckOut(value)
                  setBookingError('')
                }}
              />
              <GuestsPopover value={guests} onChange={setGuests} compact />
            </div>

            <button
              type="button"
              onClick={handleBook}
              className="mt-2.5 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#f6d686] to-[#e6b64c] text-[13px] font-semibold text-[#08233f] shadow-[0_8px_20px_rgba(230,182,76,0.34)] transition hover:from-[#f8de9c] hover:to-[#ecc15e] active:scale-[0.985]"
            >
              <BedIcon className="h-[16px] w-[16px]" />
              <span>Book Room</span>
              <ArrowRightIcon className="h-[15px] w-[15px]" />
            </button>
          </div>

          {bookingError && (
            <p
              role="alert"
              style={at(12, 408, { width: 366 })}
              className="z-40 rounded-full bg-[#7a271a]/92 px-3 py-1 text-center text-[9.5px] font-semibold leading-tight text-[#fee4e2] shadow-md"
            >
              {bookingError}
            </p>
          )}

          {/* Slide Counter tucked inside the navy wave bottom arc */}
          <div style={at(20, 424)} className="z-30 flex items-center gap-2.5 text-[10.5px] tabular-nums">
            <span>
              <b className="font-semibold text-white">0{active + 1}</b>{' '}
              <span className="text-white/55">/ 0{SLIDES.length}</span>
            </span>
            <div className="flex gap-[4px]">
              {SLIDES.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => setActive(i)}
                  className={`h-[3.5px] w-[18px] cursor-pointer rounded-full transition-colors ${
                    i === active ? 'bg-[#e6b64c]' : 'bg-white/28'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <header className="absolute inset-x-0 top-0 z-40">
        <div className="mx-auto flex max-w-[560px] items-center justify-between px-4 pt-4 sm:px-6">
          <a
            href="#home"
            aria-label="JoysStay home"
            onClick={() => setActiveLink('Home')}
            className="flex items-center"
          >
            <img
              src="/pictures/joysstay-logo-white.png"
              alt="JoysStay — Comfort Stay Always"
              className="h-[34px] w-auto object-contain"
            />
          </a>
          <div className="flex items-center gap-2">
            <a
              href="#contact"
              aria-label="Contact us"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0a2540]/12 bg-white/95 text-[#082442] shadow-sm backdrop-blur-sm transition hover:bg-white"
            >
              <PhoneIcon className="h-4 w-4" />
            </a>
            <button
              type="button"
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              aria-controls="mobile-nav-menu"
              onClick={() => setMenu((open) => !open)}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition ${
                menu
                  ? 'border-white/60 bg-white text-[#082442]'
                  : 'border-white/15 bg-[#082442]/92 text-white'
              }`}
            >
              {menu ? (
                <CloseIcon className="h-4 w-4" />
              ) : (
                <MenuIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenu(false)}
            className="fixed inset-0 z-40 cursor-default bg-[#071827]/60 backdrop-blur-sm"
          />
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="fixed inset-x-0 top-0 z-50 mx-auto max-h-[calc(100dvh-16px)] w-full max-w-[560px] overflow-y-auto rounded-b-[28px] border-b border-forest/10 bg-[#fbf9f5] px-4 pb-5 pt-4 shadow-[0_24px_60px_rgba(4,16,28,0.3)] sm:inset-x-3 sm:top-3 sm:rounded-[28px] sm:border"
          >
            <div className="flex items-center justify-between">
              <a
                href="#home"
                onClick={() => handleMobileNav('Home')}
                className="flex items-center"
              >
                <img
                  src="/pictures/joysstay-logo-blue.png"
                  alt="JoysStay — Comfort Stay Always"
                  className="h-[36px] w-auto object-contain"
                />
              </a>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenu(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted shadow-sm transition hover:border-[#0e283e]/25 hover:text-ink"
              >
                <CloseIcon className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="mt-5 grid gap-1">
              {MOBILE_NAV_LINKS.map((item) => {
                const isActive = activeLink === item.label
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(event) =>
                      handleMobileNav(item.label, item.href, event)
                    }
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#082442] text-white'
                        : 'text-ink hover:bg-forest/5'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#e8ce9c]" />
                    )}
                  </a>
                )
              })}
            </div>

            <div className="mt-4 grid gap-2.5 border-t border-forest/10 pt-4">
              <a
                href="#contact"
                onClick={() => setMenu(false)}
                className="flex items-center justify-center gap-2 rounded-full border border-forest/20 bg-white px-5 py-3 text-[13.5px] font-semibold text-[#082442] transition hover:border-forest/40 hover:bg-forest/5"
              >
                <PhoneIcon className="h-4 w-4" />
                Contact Us
              </a>
              <button
                type="button"
                onClick={() => {
                  setMenu(false)
                  navigate('/rooms')
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#082442] px-5 py-3 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_rgba(8,36,66,0.22)] transition hover:bg-[#10345a] active:scale-[0.99]"
              >
                Book Room
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </nav>
        </>
      )}
    </section>
  )
}
