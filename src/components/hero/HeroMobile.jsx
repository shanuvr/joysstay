import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CloseIcon,
  JoysStayLogo,
  MenuIcon,
  PhoneIcon,
  UserIcon,
} from './Icons'
import Sprig from './Sprig'

// Positions are pixels on a 390px-wide phone design, scaled to fit.
const W = 390
const H = 448
const SLIDES = ['/pictures/room1.png', '/pictures/hero_joysstay.jpg', '/pictures/room2.png']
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
  const box = useRef(null)
  const [scale, setScale] = useState(1)
  const [active, setActive] = useState(0)
  const [menu, setMenu] = useState(false)
  const [tab, setTab] = useState('Book Your Stay')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('2 Adults')

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const go = (step) => setActive((i) => (i + step + SLIDES.length) % SLIDES.length)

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

          {/* Header */}
          <a href="#home" style={at(20, 18)} className="flex items-center gap-1.5 text-[21px] font-bold text-white">
            <JoysStayLogo className="h-[26px] w-[30px] text-[#e8ce9c]" />
            <span>JoysStay</span>
          </a>
          <a
            href="#contact"
            aria-label="Contact us"
            style={at(298, 17, { width: 36, height: 36 })}
            className="flex items-center justify-center rounded-full bg-white text-forest shadow-sm"
          >
            <PhoneIcon className="h-4 w-4" />
          </a>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            style={at(342, 17, { width: 36, height: 36 })}
            className="flex cursor-pointer items-center justify-center rounded-full bg-[#102c44] text-white shadow-sm"
          >
            {menu ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
          {menu && (
            <nav style={at(238, 62, { width: 140 })} className="z-20 flex flex-col rounded-2xl bg-white p-2 text-[14px] shadow-xl">
              {['Home', 'Rooms', 'Amenities', 'Gallery', 'About'].map((l) => (
                <a
                  key={l}
                  href={`#${l.toLowerCase()}`}
                  onClick={() => setMenu(false)}
                  className="rounded-xl px-3 py-2 hover:bg-forest/5"
                >
                  {l}
                </a>
              ))}
            </nav>
          )}

          {/* Hero Copy */}
          <p style={at(20, 78)} className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#e2c693]">
            Boutique Homestay
          </p>
          <h1 style={at(20, 98)} className="whitespace-nowrap font-display text-[30px] font-medium leading-[33px] text-white">
            A Peaceful
            <br />
            Escape in
            <br />
            <span className="text-sage">Nature</span>
          </h1>
          <p style={at(20, 208, { width: 132 })} className="text-[11px] leading-[16.5px] text-white/88">
            A cozy homestay where modern comfort meets the calm of nature.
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
            0{active + 1} / 03
          </span>

          {/* Sleek De-congested Booking Bar */}
          <div
            id="hero-booking-anchor"
            style={at(10, 306, { width: 370 })}
            className="rounded-[22px] border border-[#e8ce9c]/16 bg-[#143048]/95 p-2.5 shadow-[0_18px_40px_rgba(9,24,38,0.28)] backdrop-blur-sm"
          >
            <div className="mb-2.5 flex gap-2 px-0.5">
              {['Book Your Stay', 'Check Availability'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold transition-colors ${
                    tab === t ? 'bg-[#fbf9f5] text-[#0e283e]' : 'bg-white/10 text-white/90'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex h-[46px] items-center rounded-full bg-[#fbf9f5] py-1 pl-1 pr-1 text-[#16202a]">
              <DateField label="Check In" value={checkIn} onChange={setCheckIn} />
              <DateField label="Check Out" value={checkOut} min={checkIn} onChange={setCheckOut} />
              <label className="flex shrink-0 cursor-pointer items-center gap-1 px-2">
                <UserIcon className="h-[14px] w-[14px] shrink-0 text-[#1b3a54]" />
                <span className="whitespace-nowrap leading-[12.5px]">
                  <b className="block text-[9.5px] font-bold text-[#142330]">Guests</b>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    aria-label="Guests"
                    className="w-[46px] cursor-pointer appearance-none bg-transparent text-[8.5px] font-medium text-[#46535f] outline-none"
                  >
                    {['1 Adult', '2 Adults', '3 Adults', '4 Adults'].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </span>
              </label>
              <a
                href="#rooms"
                className="flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#1a4468] px-3 py-2.5 text-[9.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#12324d]"
              >
                {tab === 'Book Your Stay' ? 'Book Room' : 'Check Now'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
