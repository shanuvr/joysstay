import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HeroBookingBar from './HeroBookingBar'
import HeroMobile from './HeroMobile'
import Sprig from './Sprig'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BedIcon,
  HeartIcon,
  MapPinIcon,
  PhoneIcon,
} from './Icons'

// Every number below is a pixel position on the 1536px-wide reference canvas.
const W = 1536
const H = 740

const SLIDES = [
  '/pictures/room1/room1-front.png',
  '/pictures/room2/room2-front.png',
  '/pictures/room3/room3-front.png',
  '/pictures/room4/room4-front.png',
  '/pictures/room5/room5-front.png',
]

// Clean full-bleed rounded arch room frame tucked under the navy wave and bottom cream sweep
const PHOTO_ARCH =
  'M640,740 L640,260 C640,124 736,88 946,88 L1536,80 L1536,740 Z'

// Smooth organic navy wave matching Boutique Stay Booking Experience.png
const NAVY_WAVE =
  'M0,0 H412 C450,70 502,128 588,162 C686,202 756,246 756,318 C756,396 704,458 696,528 C688,596 742,630 855,624 C950,618 1030,610 1110,624 C970,636 860,656 710,680 C520,710 410,714 310,710 C190,704 82,676 0,626 Z'

// Soft cream bottom transition wave that separates photo & navy wave cleanly into OurStaySection
const CREAM_BOTTOM_WAVE =
  'M0,628 C86,678 194,704 312,710 C432,716 540,700 712,664 C852,634 942,612 1046,620 C1168,628 1280,688 1412,704 C1468,710 1508,710 1536,708 V740 H0 Z'

// Tapered champagne-gold wave edge ribbons
const GOLD_RIBBON_TOP =
  'M408,0 C446,72 500,130 588,162 C504,124 454,66 420,0 Z'

const GOLD_RIBBON_BOTTOM =
  'M0,618 C88,670 198,698 316,706 C348,708 378,709 404,708 C374,712 342,713 308,711 C190,704 82,678 0,631 Z'

const FEATURES = [
  { label: 'Prime Location', Icon: MapPinIcon, x: 104 },
  { label: 'Cozy Rooms', Icon: BedIcon, x: 300 },
  { label: 'Warm Service', Icon: HeartIcon, x: 478 },
]

const LINKS = [
  ['Rooms', '/rooms', 672],
  ['Amenities', '#amenities', 766],
  ['About', '#about', 856],
]

const at = (left, top, extra) => ({ position: 'absolute', left, top, ...extra })

function HeroDesktop() {
  const box = useRef(null)
  const [scale, setScale] = useState(1)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width) setScale(entry.contentRect.width / W)
    })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActive((i) => (i + 1) % SLIDES.length)
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [active])

  const go = (step) => setActive((i) => (i + step + SLIDES.length) % SLIDES.length)

  return (
    <div ref={box} className="relative z-30 w-full overflow-x-clip" style={{ height: H * scale }}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: W, height: H, transform: `scale(${scale})` }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="pointer-events-none absolute inset-0">
          <defs>
            <clipPath id="hero-photo">
              <path d={PHOTO_ARCH} />
            </clipPath>
            <linearGradient id="navy-hero-wave" x1="0%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#0b2b4c" />
              <stop offset="55%" stopColor="#061e38" />
              <stop offset="100%" stopColor="#041529" />
            </linearGradient>
            <linearGradient id="gold-ribbon-top" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5d98e" />
              <stop offset="65%" stopColor="#dfb052" />
              <stop offset="100%" stopColor="#dfb052" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="gold-ribbon-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f2ce78" />
              <stop offset="62%" stopColor="#e2b453" />
              <stop offset="100%" stopColor="#e2b453" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. Full-bleed right-side room photo */}
          <g clipPath="url(#hero-photo)">
            {SLIDES.map((src, i) => (
              <image
                key={src}
                href={src}
                x="640"
                y="76"
                width="896"
                height="650"
                preserveAspectRatio="xMidYMid slice"
                style={{ opacity: i === active ? 1 : 0, transition: 'opacity 650ms ease' }}
              />
            ))}
          </g>

          {/* 2. Deep navy organic wave */}
          <path fill="url(#navy-hero-wave)" d={NAVY_WAVE} />

          {/* 3. Subtle champagne-gold wave ribbons */}
          <path fill="url(#gold-ribbon-top)" d={GOLD_RIBBON_TOP} />
          <path fill="url(#gold-ribbon-bottom)" d={GOLD_RIBBON_BOTTOM} />

          {/* 4. Clean cream bottom sweep into OurStaySection */}
          <path fill="#faf6f0" d={CREAM_BOTTOM_WAVE} />

          {/* 5. Soft blurred corner foliage */}
          <Sprig x={-18} y={84} angle={38} size={0.55} tone="lush" />
          <Sprig x={1548} y={24} angle={150} size={0.62} tone="lush" />
          <Sprig x={1550} y={718} angle={218} size={0.65} tone="lush" />
        </svg>

        {/* Navbar */}
        <a href="#home" style={at(86, 18)} className="flex items-center">
          <img
            src="/pictures/joysstay-logo-white.png"
            alt="JoysStay — Comfort Stay Always"
            className="h-[52px] w-auto object-contain"
          />
        </a>

        <a
          href="#home"
          style={at(534, 24, { width: 88, height: 42 })}
          className="flex items-center justify-center rounded-full bg-[#082442] text-[14.5px] font-semibold text-white shadow-sm"
        >
          Home
        </a>
        {LINKS.map(([label, href, x]) =>
          href.startsWith('/') ? (
            <Link
              key={label}
              to={href}
              style={at(x, 34, { transform: 'translateX(-50%)' })}
              className="whitespace-nowrap text-[14.5px] font-semibold leading-[22px] text-[#0e2238] transition-colors hover:text-[#1d4e7d]"
            >
              {label}
            </Link>
          ) : (
            <a
              key={label}
              href={href}
              style={at(x, 34, { transform: 'translateX(-50%)' })}
              className="whitespace-nowrap text-[14.5px] font-semibold leading-[22px] text-[#0e2238] transition-colors hover:text-[#1d4e7d]"
            >
              {label}
            </a>
          ),
        )}

        <Link
          to="/find-booking"
          style={at(942, 22, { height: 44 })}
          className="flex items-center gap-2 rounded-full border border-[#0a2540]/14 bg-white/95 px-4 text-[14px] font-semibold whitespace-nowrap text-[#0e2238] shadow-[0_6px_18px_rgba(8,36,66,0.06)] transition-colors hover:border-[#0a2540]/28 hover:bg-white"
        >
          <Search className="h-[15px] w-[15px] text-[#0a2540]" />
          <span>Find My Booking</span>
        </Link>
        <a
          href="#contact"
          style={at(1148, 22, { height: 44 })}
          className="flex items-center gap-2 rounded-full border border-[#0a2540]/14 bg-white/95 px-5 text-[14px] font-semibold text-[#0e2238] shadow-[0_6px_18px_rgba(8,36,66,0.06)] transition-colors hover:border-[#0a2540]/28 hover:bg-white"
        >
          <PhoneIcon className="h-[16px] w-[16px] text-[#0a2540]" />
          <span>Contact Us</span>
        </a>
        <Link
          to="/rooms"
          style={at(1306, 22, { width: 168, height: 44 })}
          className="flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#082442] text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(8,36,66,0.22)] transition-colors hover:bg-[#10345a]"
        >
          <span>Book Room</span>
          <ArrowRightIcon className="h-4 w-4" />
        </Link>

        {/* Left Hero Copy */}
        <div style={at(104, 146)} className="flex items-center gap-4">
          <p className="text-[14.5px] font-semibold uppercase leading-[18px] tracking-[0.18em] text-[#e8c675]">
            Boutique Rental Home
          </p>
          <span aria-hidden="true" className="h-px w-[92px] bg-[#e8c675]/75" />
        </div>

        <h1
          style={at(104, 178)}
          className="whitespace-nowrap font-display text-[72px] font-medium leading-[74px] tracking-[-0.015em] text-white"
        >
          A Peaceful
          <br />
          Stay in <span className="text-[#f2cf78]">Comfort</span>
        </h1>

        <p style={at(104, 344, { width: 430 })} className="text-[18.5px] leading-[27px] text-white/86">
          A cozy rental home where thoughtful design meets genuine warm hospitality.
        </p>

        {FEATURES.map(({ label, Icon, x }) => (
          <div key={label} style={at(x, 422)} className="flex items-center gap-3 whitespace-nowrap">
            <span className="flex h-[44px] w-[44px] items-center justify-center rounded-[13px] border border-[#e8c675]/35 bg-[#103050]/88 text-[#f2cf78]">
              <Icon className="h-[21px] w-[21px]" />
            </span>
            <span className="text-[14.5px] font-medium text-white">{label}</span>
          </div>
        ))}

        {/* Right Slider Arrows */}
        {[
          ['Next slide', 1, ArrowRightIcon, 374, 'bg-[#082442] text-white shadow-[0_8px_20px_rgba(4,18,34,0.28)]'],
          ['Previous slide', -1, ArrowLeftIcon, 432, 'border border-[#0a2540]/12 bg-white/95 text-[#082442] shadow-[0_8px_20px_rgba(4,18,34,0.14)]'],
        ].map(([label, step, Icon, top, look]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => go(step)}
            style={at(1456, top, { width: 48, height: 48 })}
            className={`z-30 flex cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${look}`}
          >
            <Icon className="h-5 w-5" />
          </button>
        ))}

        {/* Full-Width Prominent Floating White Booking Pill */}
        <div id="hero-booking-anchor" style={at(104, 514, { width: 1090 })} className="z-40">
          <HeroBookingBar />
        </div>

        {/* Bottom-left Slide Counter inside the navy wave */}
        <div style={at(204, 650)} className="z-30 flex items-center gap-4 text-[14px] leading-5 tabular-nums">
          <span>
            <b className="font-semibold text-white">0{active + 1}</b>{' '}
            <span className="text-white/55">/ 0{SLIDES.length}</span>
          </span>
          <div className="flex gap-[6px]">
            {SLIDES.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                onClick={() => setActive(i)}
                className={`h-[5px] w-[34px] cursor-pointer rounded-full transition-colors ${
                  i === active ? 'bg-[#e6b64c]' : 'bg-white/26 hover:bg-white/45'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HeroSection() {
  // Render only one version, so IDs are never duplicated.
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const update = () => setDesktop(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  if (!desktop) return <HeroMobile />

  return (
    <section id="home" className="w-full bg-cream">
      <HeroDesktop />
    </section>
  )
}
