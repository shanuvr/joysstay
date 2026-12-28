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
const H = 430
const SLIDES = ['/pictures/hero_joysstay.jpg', '/pictures/room1.png', '/pictures/room2.png']
const PHOTO =
  'M200,72 L340,60 Q378,58 372,92 L350,234 Q344,264 312,260 L170,238 Q146,234 150,210 L176,96 Q180,74 200,72 Z'
const at = (left, top, extra) => ({ position: 'absolute', left, top, ...extra })

function DateField({ label, value, min, onChange }) {
  return (
    <label className="relative flex flex-1 items-center gap-1.5 border-r border-black/10 px-1.5">
      <CalendarIcon className="h-4 w-4 shrink-0" />
      <span className="text-[10px] leading-[14px]">
        <b className="block">{label}</b>
        <span className="text-black/55">{value ? value.split('-').reverse().slice(0, 2).join('/') : 'Select date'}</span>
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
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="absolute inset-0">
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
              d="M0,0 H190 C200,40 232,52 214,95 C190,150 140,215 200,262 C260,305 390,280 390,335 V390 C300,425 100,432 0,405 Z"
            />
            <path fill="#DDE2EC" d="M225,58 L330,45 Q356,44 362,62 Q390,66 386,96 L362,226 Q356,250 330,250 L250,200 Z" />
            <g clipPath="url(#hero-photo-mobile)">
              {SLIDES.map((src, i) => (
                <image
                  key={src}
                  href={src}
                  x="146"
                  y="58"
                  width="232"
                  height="208"
                  preserveAspectRatio="xMidYMid slice"
                  style={{ opacity: i === active ? 1 : 0, transition: 'opacity 650ms' }}
                />
              ))}
            </g>
            <Sprig x={410} y={8} angle={160} size={0.6} />
          </svg>

          <a href="#home" style={at(20, 18)} className="flex items-center gap-1.5 text-[21px] font-bold text-white">
            <JoysStayLogo className="h-[26px] w-[30px] text-[#e8ce9c]" />
            <span>JoysStay</span>
          </a>
          <a
            href="#contact"
            aria-label="Contact us"
            style={at(298, 18, { width: 36, height: 36 })}
            className="flex items-center justify-center rounded-full bg-white text-forest shadow"
          >
            <PhoneIcon className="h-4 w-4" />
          </a>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
            style={at(342, 18, { width: 36, height: 36 })}
            className="flex cursor-pointer items-center justify-center rounded-full bg-[#102c44] text-white"
          >
            {menu ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
          {menu && (
            <nav style={at(238, 62, { width: 140 })} className="z-20 flex flex-col rounded-2xl bg-white p-2 text-[14px] shadow-xl">
              {['Home', 'Rooms', 'Amenities', 'Gallery', 'About'].map((l) => (
                <a key={l} href={`#${l.toLowerCase()}`} onClick={() => setMenu(false)} className="rounded-xl px-3 py-2 hover:bg-forest/5">
                  {l}
                </a>
              ))}
            </nav>
          )}

          <p style={at(20, 76)} className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#e2c693]">
            Boutique Homestay
          </p>
          <h1 style={at(20, 94)} className="whitespace-nowrap font-display text-[30px] font-medium leading-[32px] text-white">
            A Peaceful
            <br />
            Escape in
            <br />
            <span className="text-sage">Nature</span>
          </h1>
          <p style={at(20, 200, { width: 125 })} className="text-[11px] leading-[16px] text-white/90">
            A cozy homestay where modern comfort meets the calm of nature.
          </p>

          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(1)}
            style={at(352, 168, { width: 30, height: 30 })}
            className="flex cursor-pointer items-center justify-center rounded-full bg-[#102c44] text-white"
          >
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(-1)}
            style={at(352, 204, { width: 30, height: 30 })}
            className="flex cursor-pointer items-center justify-center rounded-full bg-white shadow"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span style={at(316, 270)} className="text-[11px] font-semibold text-ink">
            0{active + 1} / 03
          </span>

          <div id="hero-booking-anchor" style={at(12, 296, { width: 366 })} className="rounded-[20px] bg-[#143048]/95 p-2.5 shadow-xl backdrop-blur-sm">
            <div className="mb-2 flex gap-2">
              {['Book Your Stay', 'Check Availability'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold ${tab === t ? 'bg-[#fbf9f5] text-[#0e283e]' : 'bg-white/10 text-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex h-[48px] items-center rounded-2xl bg-[#fbf9f5] p-1 text-[#16202a]">
              <DateField label="Check In" value={checkIn} onChange={setCheckIn} />
              <DateField label="Check Out" value={checkOut} min={checkIn} onChange={setCheckOut} />
              <label className="flex items-center gap-1 px-1.5">
                <UserIcon className="h-4 w-4" />
                <span className="text-[10px] leading-[14px]">
                  <b className="block">Guests</b>
                  <select value={guests} onChange={(e) => setGuests(e.target.value)} className="w-[50px] appearance-none bg-transparent">
                    {['1 Adult', '2 Adults', '3 Adults', '4 Adults'].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </span>
              </label>
              <a href="#rooms" className="rounded-full bg-[#1a4468] px-3 py-2.5 text-[10px] font-semibold text-white">
                {tab === 'Book Your Stay' ? 'Book Room' : 'Check Now'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
