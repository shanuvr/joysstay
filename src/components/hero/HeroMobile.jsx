import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GuestsPopover from './GuestsPopover'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CloseIcon,
  MenuIcon,
  PhoneIcon,
} from './Icons'
import Sprig from './Sprig'

// Positions are pixels on a 390px-wide phone design, scaled to fit.
const W = 390
const H = 448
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
  { label: 'Gallery', href: '#gallery' },
  { label: 'About', href: '#about' },
]
const PHOTO =
  'M202,76 L342,64 Q378,62 372,96 L350,238 Q344,268 312,264 L172,242 Q148,238 152,214 L178,100 Q182,78 202,76 Z'
const at = (left, top, extra) => ({ position: 'absolute', left, top, ...extra })

function DateField({ label, value, min, onChange }) {
  return (
    <label className="relative flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 border-r border-black/10 px-2">
      <CalendarIcon className="h-[14px] w-[14px] shrink-0 text-[#1b3a54]" />
      <span className="min-w-0 whitespace-nowrap leading-[12.5px]">
        <b className="block text-[9.5px] font-bold text-[#142330]">{label}</b>
        <span className="block text-[8.5px] text-[#626f7a]">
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
    if (!checkIn || !checkOut) {
      setBookingError('Select check-in & check-out dates')
      return
    }
    if (checkOut <= checkIn) {
      setBookingError('Check-out must be after check-in')
      return
    }
    setBookingError('')
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      adults: String(guests.adults),
      children: String(guests.children),
    })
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
                <path d={PHOTO} />
              </clipPath>
              <linearGradient id="twilight-wave-mobile" x1="0%" y1="0%" x2="90%" y2="100%">
                <stop offset="0%" stopColor="#173e5e" />
                <stop offset="55%" stopColor="#102c44" />
                <stop offset="100%" stopColor="#0a1f32" />
              </linearGradient>
            </defs>
            <path
              fill="url(#twilight-wave-mobile)"
              d="M0,0 H190 C200,40 232,54 214,98 C190,154 142,222 202,272 C262,314 390,290 390,348 V406 C300,442 100,448 0,420 Z"
            />
            <path
              fill="#DDE2EC"
              d="M225,62 L330,49 Q356,48 362,66 Q390,70 386,100 L362,230 Q356,254 330,254 L250,204 Z"
            />
            <g clipPath="url(#hero-photo-mobile)">
              {SLIDES.map((src, i) => (
                <image
                  key={src}
                  href={src}
                  x="148"
                  y="62"
                  width="232"
                  height="208"
                  preserveAspectRatio="xMidYMid slice"
                  style={{ opacity: i === active ? 1 : 0, transition: 'opacity 650ms' }}
                />
              ))}
            </g>
            <Sprig x={410} y={8} angle={160} size={0.58} />
          </svg>

          {/* Hero Copy */}
          <p style={at(20, 78)} className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#e2c693]">
            Boutique Rental Home
          </p>
          <h1 style={at(20, 98)} className="whitespace-nowrap font-display text-[30px] font-medium leading-[33px] text-white">
            A Peaceful
            <br />
            Stay in
            <br />
            <span className="text-sage">Comfort</span>
          </h1>
          <p style={at(20, 208, { width: 132 })} className="text-[11px] leading-[16.5px] text-white/88">
            A cozy rental home where thoughtful design meets genuine warm hospitality.
          </p>

          {/* Slider Arrows & Counter */}
          <button
            type="button"
            aria-label="Next slide"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              go(1)
            }}
            style={at(352, 174, { width: 30, height: 30 })}
            className="z-30 flex cursor-pointer items-center justify-center rounded-full bg-[#102c44] text-white shadow-sm active:scale-95"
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
            style={at(352, 210, { width: 30, height: 30 })}
            className="z-30 flex cursor-pointer items-center justify-center rounded-full bg-white text-[#102c44] shadow-sm active:scale-95"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span style={at(316, 276)} className="pointer-events-none text-[11px] font-semibold text-ink tabular-nums">
            0{active + 1} / 0{SLIDES.length}
          </span>

          {/* Twilight-Blue Mobile Booking Bar (crisp gradient hairline border) */}
          <div
            id="hero-booking-anchor"
            style={at(10, 306, { width: 370 })}
            className="rounded-[23.5px] bg-gradient-to-br from-[#e2c693]/75 via-[#9cc0df]/55 to-white/25 p-[1.5px] shadow-[0_18px_40px_rgba(4,16,28,0.44),0_0_16px_rgba(156,192,223,0.12)]"
          >
            <div className="flex min-h-[104px] flex-col justify-between rounded-[22px] bg-gradient-to-br from-[#1b4366] via-[#14334e] to-[#0e263c] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-sm">
            <div className="flex items-center justify-between px-1">
              <span className="font-display text-[13.5px] font-medium leading-none text-white">
                Book your stay
              </span>
              <span className="rounded-full border border-white/18 bg-white/10 px-2 py-0.5 text-[9px] font-medium text-white/85 tabular-nums">
                From <b className="font-semibold text-white">₹1,615</b>/nt
              </span>
            </div>
            <div className="mt-2 flex h-[46px] items-center rounded-full bg-white py-1 pl-1 pr-1 text-[#0e283e] shadow-[0_10px_22px_rgba(4,14,24,0.26)]">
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
              <button
                type="button"
                onClick={handleBook}
                className="flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/15 bg-gradient-to-r from-[#1f5785] to-[#123857] px-3 py-2.5 text-[9.5px] font-semibold text-white shadow-[0_6px_14px_rgba(20,62,96,0.34)] transition-colors hover:from-[#2669a0] hover:to-[#18486f] active:scale-95"
              >
                Book Room
              </button>
            </div>
            </div>
          </div>
          {bookingError && (
            <p
              role="alert"
              style={at(10, 416, { width: 370 })}
              className="z-30 rounded-full bg-[#7a271a]/90 px-2 py-1 text-center text-[9px] font-semibold leading-tight text-[#fee4e2]"
            >
              {bookingError}
            </p>
          )}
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
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/95 text-forest shadow-sm backdrop-blur-sm transition hover:bg-white"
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
                  ? 'border-white/60 bg-white text-forest'
                  : 'border-white/15 bg-[#102c44]/90 text-white'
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
                        ? 'bg-forest text-white'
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
                className="flex items-center justify-center gap-2 rounded-full border border-forest/20 bg-white px-5 py-3 text-[13.5px] font-semibold text-forest transition hover:border-forest/40 hover:bg-forest/5"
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
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_rgba(14,40,62,0.22)] transition hover:bg-forest-deep active:scale-[0.99]"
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
