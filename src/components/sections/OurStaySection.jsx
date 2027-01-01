import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ROOMS } from '../../data/rooms'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BedIcon,
  HeartIcon,
  UserIcon,
} from '../hero/Icons'
import {
  DiamondDivider,
  DotGrid,
  LeafWatermark,
  SubtleCurveAccent,
} from '../shared/PageDecor'

const formatINR = (amount) => `₹${amount.toLocaleString('en-IN')}`

function RoomCard({ room, saved, onToggleSave }) {
  return (
    <article className="group flex w-[216px] shrink-0 snap-start flex-col rounded-[18px] border border-[#0e283e]/6 bg-white p-1.5 shadow-[0_10px_28px_rgba(14,40,62,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(14,40,62,0.12)] md:w-auto md:shrink md:rounded-[22px] md:p-2.5">
      {/* Photo Frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[13px] bg-cream-soft md:rounded-[16px]">
        <Link
          to={`/rooms#room-${room.id}`}
          aria-label={`View and book ${room.name}`}
          className="block h-full w-full"
        >
          <img
            src={room.image}
            alt={room.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>
        <button
          type="button"
          aria-label={saved ? `Remove ${room.name} from saved` : `Save ${room.name}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(room.id)}
          className={`absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 active:scale-95 md:right-3 md:top-3 md:h-9 md:w-9 ${
            saved
              ? 'border-[#e8ce9c] bg-[#0e283e]/85 text-[#e8ce9c]'
              : 'border-white/55 bg-black/30 text-white hover:bg-black/45'
          }`}
        >
          <HeartIcon className="h-[13px] w-[13px] md:h-[17px] md:w-[17px]" filled={saved} />
        </button>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-2.5 md:px-2 md:pb-2 md:pt-3.5">
        {/* Row 1: Title + Price */}
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="min-w-0 truncate text-[13px] font-bold leading-snug tracking-[-0.015em] text-ink md:text-[14.5px] xl:text-[15.5px]">
            <Link
              to={`/rooms#room-${room.id}`}
              className="transition-colors hover:text-forest"
            >
              {room.name}
            </Link>
          </h3>
          <span className="shrink-0 whitespace-nowrap text-[13px] font-bold leading-snug text-forest tabular-nums md:text-[15px] xl:text-[16.5px]">
            {formatINR(room.price)}
          </span>
        </div>

        {/* Row 2: Guests + Bed + / night on ONE single line */}
        <div className="mt-1 flex flex-nowrap items-center justify-between gap-1.5 text-[10px] text-ink-muted md:mt-1.5 md:gap-2 md:text-[11.5px] xl:text-[12.5px]">
          <div className="flex min-w-0 flex-nowrap items-center gap-2 md:gap-2.5 xl:gap-3">
            <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap md:gap-1">
              <UserIcon className="h-3 w-3 text-forest/75 md:h-3.5 md:w-3.5" />
              Max {room.guests}
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap md:gap-1">
              <BedIcon className="h-3 w-3 text-forest/75 md:h-3.5 md:w-3.5" />
              {room.bed}
            </span>
          </div>
          <span className="shrink-0 whitespace-nowrap text-[9.5px] text-ink-muted/85 md:text-[11px] xl:text-[12px]">
            / night
          </span>
        </div>
      </div>
    </article>
  )
}

export default function OurStaySection() {
  const [savedIds, setSavedIds] = useState([])
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)
  const trackRef = useRef(null)

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const updateScrollState = () => {
    const el = trackRef.current
    if (!el) return
    setCanLeft(el.scrollLeft > 4)
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }

  useEffect(() => {
    updateScrollState()
    window.addEventListener('resize', updateScrollState)
    return () => window.removeEventListener('resize', updateScrollState)
  }, [])

  const scrollByCard = (e, dir) => {
    e.preventDefault()
    e.stopPropagation()
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const nextLeft = Math.max(0, Math.min(maxScroll, el.scrollLeft + dir * 228))
    el.scrollTo({ left: nextLeft, behavior: 'smooth' })
  }

  return (
    <section
      id="rooms"
      className="relative w-full scroll-mt-6 overflow-x-clip bg-cream py-8 sm:py-11 lg:py-12"
    >
      {/* Subtle organic backdrop wash & visible minimal editorial accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-6 h-[240px] w-[360px] rounded-full bg-[#e5ebf3]/75 blur-3xl"
      />
      <DotGrid className="absolute left-3 top-4 w-[66px] text-[#c9a35f]/35 sm:left-6 sm:w-[82px] lg:left-8 lg:top-6 lg:w-[92px]" />
      <LeafWatermark className="absolute right-1 top-2 w-[96px] rotate-12 text-[#0e283e]/[0.14] lg:right-[2%] lg:top-2 lg:w-[140px] lg:text-[#0e283e]/[0.13]" />
      <SubtleCurveAccent className="absolute bottom-2 left-[14%] w-[200px] text-[#0e283e]/[0.16] sm:w-[260px] lg:left-[18%] lg:w-[300px]" />

      <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-7 xl:gap-9">
          {/* Left Intro Column */}
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between lg:w-[235px] lg:shrink-0 lg:flex-col lg:items-start lg:justify-start xl:w-[265px]">
            <div className="max-w-[340px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted sm:text-[12px]">
                Our Stay
              </p>
              <h2 className="mt-2 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[32px] lg:text-[30px] xl:text-[34px]">
                Rooms Designed
                <br />
                for Relaxation
              </h2>
              <p className="mt-2.5 text-[13.5px] leading-[1.58] text-ink-muted sm:mt-3 sm:text-[14.5px]">
                Spacious, comfortable and thoughtfully curated rooms for a perfect stay.
              </p>
            </div>

            {/* Action row: Explore Rooms CTA + Mobile Scroll Arrows */}
            <div className="flex w-full items-center justify-between gap-3 sm:w-auto lg:w-full">
              <Link
                to="/rooms"
                className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-forest/70 bg-transparent px-5 py-2 text-[13.5px] font-semibold text-ink transition-all duration-200 hover:border-forest hover:bg-forest hover:text-white active:scale-[0.98] sm:px-6 sm:py-2.5 sm:text-[14px]"
              >
                <span>Explore Rooms</span>
                <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              {/* Mobile Scroll Hint Arrow Buttons */}
              <div className="flex items-center gap-2 md:hidden">
                <button
                  type="button"
                  onClick={(e) => scrollByCard(e, -1)}
                  disabled={!canLeft}
                  aria-label="Scroll rooms left"
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-forest/18 bg-white text-forest shadow-sm transition-all active:scale-95 ${
                    canLeft ? 'opacity-100 hover:bg-cream-soft' : 'cursor-default opacity-40'
                  }`}
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => scrollByCard(e, 1)}
                  disabled={!canRight}
                  aria-label="Scroll rooms right"
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-forest text-white shadow-sm transition-all active:scale-95 ${
                    canRight ? 'opacity-100 hover:bg-forest-deep' : 'cursor-default opacity-40'
                  }`}
                >
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Room Cards: Compact swipeable row on mobile, 3 equal wide cards on md+ */}
          <div
            ref={trackRef}
            onScroll={updateScrollState}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:flex-1 md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 xl:gap-5"
          >
            {ROOMS.slice(0, 3).map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                saved={savedIds.includes(room.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        </div>
      </div>
      <DiamondDivider className="mt-8 sm:mt-10 lg:mt-12" />
    </section>
  )
}
