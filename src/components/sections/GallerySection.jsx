import { useEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from '../hero/Icons'
import {
  DiamondDivider,
  DotGrid,
  EdgeSprig,
  SubtleCurveAccent,
} from '../shared/PageDecor'

const GALLERY_ITEMS = [
  {
    src: '/pictures/hero_joysstay.jpg',
    title: 'Evening Entrance',
    alt: 'JoysStay Boutique Rental Home illuminated entrance facade at twilight',
  },
  {
    src: '/pictures/room1.png',
    title: 'Deluxe Room',
    alt: 'Spacious deluxe room with crisp linens and navy accent pillows',
  },
  {
    src: '/pictures/gallery5.jpg',
    title: 'Lounge & Reception',
    alt: 'Warm welcoming lounge and reception area with evening lighting',
  },
  {
    src: '/pictures/room2.png',
    title: 'Family Suite',
    alt: 'Warmly lit family suite with dark wood curtains and king bed',
  },
  {
    src: '/pictures/room3.jpg',
    title: 'Cottage Room',
    alt: 'Cozy cottage room overlooking greenery with soft bedside sconces',
  },
]

export default function GallerySection() {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)
  const trackRef = useRef(null)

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

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i + 1) % GALLERY_ITEMS.length)
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxIndex])

  const scrollTrack = (dir) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * 224, behavior: 'smooth' })
  }

  return (
    <section
      id="gallery"
      className="relative w-full scroll-mt-6 overflow-x-clip bg-cream py-8 sm:py-10 lg:py-11"
    >
      {/* Subtle soft wash & visible minimal accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-[200px] w-[320px] rounded-full bg-[#efe5d0]/80 blur-3xl"
      />
      <DotGrid className="absolute right-3 top-4 w-[66px] text-[#c9a35f]/35 sm:right-6 sm:w-[82px] lg:right-10 lg:top-6 lg:w-[92px]" />
      <EdgeSprig
        side="left"
        angle={20}
        size={0.95}
        opacity={0.9}
        className="absolute -left-2 -top-6 z-20 w-[106px] lg:hidden"
      />
      <SubtleCurveAccent className="absolute right-[10%] top-3 w-[190px] text-[#0e283e]/[0.16] sm:w-[240px] lg:right-[14%] lg:top-4 lg:w-[280px]" />

      <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        {/* Header Row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted sm:text-[12px]">
              Gallery
            </p>
            <h2 className="mt-1.5 font-display text-[28px] font-semibold leading-[1.14] tracking-[-0.015em] text-ink sm:text-[34px] xl:text-[38px]">
              A Glimpse of JoysStay
            </h2>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-forest/70 bg-transparent px-5 py-2 text-[13.5px] font-semibold text-ink transition-all duration-200 hover:border-forest hover:bg-forest hover:text-white active:scale-[0.98] sm:px-6 sm:py-2.5 sm:text-[14px]"
            >
              <span>View Gallery</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            {/* Mobile scroll arrows */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                disabled={!canLeft}
                aria-label="Scroll gallery left"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-forest/18 bg-white text-forest shadow-sm transition-all active:scale-95 ${
                  canLeft ? 'opacity-100 hover:bg-cream-soft' : 'cursor-default opacity-40'
                }`}
              >
                <ArrowLeftIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                disabled={!canRight}
                aria-label="Scroll gallery right"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-forest text-white shadow-sm transition-all active:scale-95 ${
                  canRight ? 'opacity-100 hover:bg-forest-deep' : 'cursor-default opacity-40'
                }`}
              >
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 5-Photo Row: Smooth swipeable row on mobile/tablet, 5-column grid on desktop */}
        <div
          ref={trackRef}
          onScroll={updateScrollState}
          className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mt-7 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0 xl:gap-5"
        >
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative aspect-[4/3] w-[212px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-[18px] bg-cream-soft text-left shadow-[0_10px_26px_rgba(14,40,62,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(14,40,62,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-forest lg:w-auto lg:shrink lg:rounded-[20px]"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
              />
              {/* Subtle dark caption gradient on hover */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a1f32]/75 via-[#0a1f32]/25 to-transparent px-3.5 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span className="text-[12.5px] font-semibold tracking-wide text-white">
                  {item.title}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <DiamondDivider className="mt-8 sm:mt-10 lg:mt-11" />

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="JoysStay photo gallery"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#091826]/88 p-4 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[960px]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery"
              className="absolute -top-12 right-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <CloseIcon className="h-5 w-5" />
            </button>

            <div className="relative overflow-hidden rounded-[22px] bg-[#0e2235] shadow-2xl">
              <img
                src={GALLERY_ITEMS[lightboxIndex].src}
                alt={GALLERY_ITEMS[lightboxIndex].alt}
                className="max-h-[76vh] w-full object-contain"
              />

              {/* Prev / Next Arrows */}
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setLightboxIndex((i) => (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
                }
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0e283e]/75 text-white backdrop-blur-sm transition-all hover:bg-[#0e283e] sm:left-4 sm:h-11 sm:w-11"
              >
                <ArrowLeftIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setLightboxIndex((i) => (i + 1) % GALLERY_ITEMS.length)
                }
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#0e283e]/75 text-white backdrop-blur-sm transition-all hover:bg-[#0e283e] sm:right-4 sm:h-11 sm:w-11"
              >
                <ArrowRightIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Caption + Counter */}
            <div className="mt-3 flex items-center justify-between px-1 text-[13.5px] text-white/90">
              <span className="font-medium">{GALLERY_ITEMS[lightboxIndex].title}</span>
              <span className="tabular-nums text-white/65">
                {String(lightboxIndex + 1).padStart(2, '0')} / {String(GALLERY_ITEMS.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

