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

// Every number below is a pixel position on the 1536px-wide reference design.
const W = 1536
const H = 700

const SLIDES = [
  '/pictures/room1/room1-front.png',
  '/pictures/room2/room2-front.png',
  '/pictures/room3/room3-front.png',
  '/pictures/room4/room4-front.png',
  '/pictures/room5/room5-front.png',
]

const PHOTO =
  'M775,117 L1070,84 Q1096,81 1105,101 L1119,128 Q1129,149 1156,146 L1418,125 Q1455,123 1448,166 L1345,540 C1322,600 1225,646 1145,646 L698,560 Q636,542 645,480 L727,166 Q739,124 775,117 Z'

const FEATURES = [
  { label: 'Prime Location', Icon: MapPinIcon, x: 101 },
  { label: 'Cozy Rooms', Icon: BedIcon, x: 289 },
  { label: 'Warm Service', Icon: HeartIcon, x: 452 },
]

const LINKS = [
  ['Rooms', '/rooms', 678],
  ['Amenities', '#amenities', 781],
  ['Gallery', '#gallery', 884],
  ['About', '#about', 975],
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
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="absolute inset-0">
          <defs>
            <clipPath id="hero-photo">
              <path d={PHOTO} />
            </clipPath>
            <linearGradient id="twilight-wave" x1="0%" y1="0%" x2="88%" y2="100%">
              <stop offset="0%" stopColor="#173e5e" />
              <stop offset="52%" stopColor="#102c44" />
              <stop offset="100%" stopColor="#0a1f32" />
            </linearGradient>
          </defs>

          {/* twilight blue wave */}
          <path
            fill="url(#twilight-wave)"
            d="M0,0 H416 C438,48 455,95 505,115 C590,148 690,165 706,245 C715,330 660,420 668,480 L720,610 C640,665 420,700 240,694 C140,690 60,675 0,655 Z"
          />

          {/* soft mist-stone layers */}
          <path fill="#DDE2EC" d="M1095,136 L1112,118 L1374,93 Q1408,90 1405,126 L1400,200 L1150,200 Z" />
          <path fill="#CBD3E2" d="M1400,208 L1448,209 Q1486,212 1478,248 L1386,550 Q1368,598 1305,601 L1190,610 L1200,400 Z" />

          {/* photo */}
          <g clipPath="url(#hero-photo)">
            {SLIDES.map((src, i) => (
              <image
                key={src}
                href={src}
                x="636"
                y="82"
                width="820"
                height="566"
                preserveAspectRatio="xMidYMid slice"
                style={{ opacity: i === active ? 1 : 0, transition: 'opacity 650ms ease' }}
              />
            ))}
          </g>

          <Sprig x={-22} y={70} angle={62} />
          <Sprig x={1556} y={34} angle={152} />
        </svg>

        {/* navbar */}
        <a href="#home" style={at(96, 12)} className="flex items-center">
          <img
            src="/pictures/joysstay-logo-white.png"
            alt="JoysStay — Comfort Stay Always"
            className="h-[52px] w-auto object-contain"
          />
        </a>

        <a
          href="#home"
          style={at(544, 19, { width: 77, height: 36 })}
          className="flex items-center justify-center rounded-full bg-[#102c44] text-[14px] font-semibold text-white"
        >
          Home
        </a>
        {LINKS.map(([label, href, x]) =>
          href.startsWith('/') ? (
            <Link
              key={label}
              to={href}
              style={at(x, 26, { transform: 'translateX(-50%)' })}
              className="text-[14px] font-semibold leading-[22px] text-ink transition-colors hover:text-forest"
            >
              {label}
            </Link>
          ) : (
            <a
              key={label}
              href={href}
              style={at(x, 26, { transform: 'translateX(-50%)' })}
              className="text-[14px] font-semibold leading-[22px] text-ink"
            >
              {label}
            </a>
          ),
        )}

        <a href="#contact" style={at(1151, 19)} className="flex items-center gap-2.5 text-[14px] font-medium text-ink">
          <span className="flex h-[35px] w-[35px] items-center justify-center rounded-full border border-black/15 bg-white/75 text-forest">
            <PhoneIcon className="h-4 w-4" />
          </span>
          Contact Us
        </a>
        <Link
          to="/rooms"
          style={at(1298, 15, { width: 153, height: 43 })}
          className="flex cursor-pointer items-center justify-center gap-3 rounded-full border border-forest text-[14px] font-semibold text-ink transition-colors hover:bg-forest hover:text-white"
        >
          Book Room <ArrowRightIcon className="h-4 w-4" />
        </Link>

        {/* copy */}
        <p style={at(101, 134)} className="text-[13px] font-semibold uppercase leading-[18px] tracking-[0.24em] text-[#e2c693]">
          Boutique Rental Home
        </p>
        <h1 style={at(101, 166)} className="whitespace-nowrap font-display text-[64px] font-medium leading-[65px] text-white">
          A Peaceful
          <br />
          Stay in <span className="text-sage">Comfort</span>
        </h1>
        <p style={at(101, 309, { width: 400 })} className="text-[19px] leading-[27px] text-white/88">
          A cozy rental home where thoughtful design meets genuine warm hospitality.
        </p>

        {FEATURES.map(({ label, Icon, x }) => (
          <div key={label} style={at(x, 389)} className="flex items-center gap-3 whitespace-nowrap">
            <span className="flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-sage/20 bg-[#1a3b57] text-sage">
              <Icon className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[14px] font-semibold text-white">{label}</span>
          </div>
        ))}

        {/* slider controls */}
        {[
          ['Next slide', 1, ArrowRightIcon, 359, 'bg-[#102c44] text-white'],
          ['Previous slide', -1, ArrowLeftIcon, 418, 'border border-black/15 bg-white/90 text-ink'],
        ].map(([label, step, Icon, top, look]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => go(step)}
            style={at(1422, top, { width: 47, height: 47 })}
            className={`flex cursor-pointer items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 ${look}`}
          >
            <Icon className="h-5 w-5" />
          </button>
        ))}

        <div style={at(1210, 621)} className="flex items-center gap-[20px] text-[13px] leading-5 text-ink">
          <span>
            <b>0{active + 1}</b> / 0{SLIDES.length}
          </span>
          <div className="flex gap-[5px]">
            {SLIDES.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                onClick={() => setActive(i)}
                className={`h-[5px] w-[26px] cursor-pointer rounded-full transition-colors ${i === active ? 'bg-[#cfa868]' : 'bg-black/18'}`}
              />
            ))}
          </div>
        </div>

        <div id="hero-booking-anchor" style={at(86, 477, { width: 678 })} className="z-40">
          <HeroBookingBar />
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
