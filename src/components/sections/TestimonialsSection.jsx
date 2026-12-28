import { useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, StarIcon } from '../hero/Icons'

const REVIEWS = [
  {
    name: 'Ananya M.',
    initials: 'AM',
    city: 'Bangalore',
    rating: 5,
    quote:
      'A beautiful, peaceful place to unwind. The rooms were clean, spacious and very comfortable.',
  },
  {
    name: 'Rohit K.',
    initials: 'RK',
    city: 'Kochi',
    rating: 5,
    quote:
      'Loved the calm ambience and the warm hospitality. Perfect for a relaxed weekend getaway with family.',
  },
  {
    name: 'Meera S.',
    initials: 'MS',
    city: 'Thrissur',
    rating: 5,
    quote:
      'Quiet, spotless and thoughtfully maintained. JoysStay truly feels like a home away from home!',
  },
  {
    name: 'Arjun N.',
    initials: 'AN',
    city: 'Chennai',
    rating: 5,
    quote:
      'Smooth check-in, cozy AC rooms, and genuinely helpful staff. We will definitely book again.',
  },
  {
    name: 'Priya V.',
    initials: 'PV',
    city: 'Coimbatore',
    rating: 5,
    quote:
      'Spotless rooms, warm lighting, and such a welcoming host team. Ideal for a peaceful family stay.',
  },
]

const DESKTOP_VISIBLE = 3
const MAX_INDEX = REVIEWS.length - DESKTOP_VISIBLE

function ReviewCard({ review, desktopSlide = false }) {
  return (
    <article
      className={`flex flex-col justify-between rounded-[14px] border border-[#0e283e]/5 bg-white p-3 shadow-[0_6px_18px_rgba(14,40,62,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(14,40,62,0.09)] sm:rounded-[16px] sm:p-4 lg:rounded-[18px] ${
        desktopSlide
          ? 'h-full w-full shrink-0'
          : 'w-[218px] shrink-0 snap-start sm:w-[248px]'
      }`}
    >
      <div>
        {/* 5 Stars */}
        <div
          className="flex items-center gap-0.5 text-[#d4a44d]"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: review.rating }).map((_, i) => (
            <StarIcon key={i} className="h-[12px] w-[12px] sm:h-[13.5px] sm:w-[13.5px]" />
          ))}
        </div>

        {/* Quote */}
        <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-[1.4] text-ink/85 sm:mt-2 sm:text-[13px] sm:leading-[1.45]">
          &ldquo;{review.quote}&rdquo;
        </p>
      </div>

      {/* Author */}
      <div className="mt-2.5 flex items-center gap-2 sm:mt-3 sm:gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-forest/12 bg-gradient-to-br from-[#173e5e] to-[#0e283e] text-[9.5px] font-semibold tracking-wide text-[#e8ce9c] sm:h-8 sm:w-8 sm:text-[10.5px]">
          {review.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-bold leading-tight text-ink sm:text-[12.5px]">
            {review.name}
          </p>
          <p className="truncate text-[10px] leading-tight text-ink-muted sm:text-[11px]">
            {review.city}
          </p>
        </div>
      </div>
    </article>
  )
}

export default function TestimonialsSection() {
  const [startIndex, setStartIndex] = useState(0)
  const trackRef = useRef(null)

  const handleNext = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setStartIndex((prev) => (prev >= MAX_INDEX ? 0 : prev + 1))

    const el = trackRef.current
    if (el) {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
      const nextLeft = el.scrollLeft + 230 >= maxScroll ? 0 : el.scrollLeft + 230
      el.scrollTo({ left: nextLeft, behavior: 'smooth' })
    }
  }

  const handlePrev = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setStartIndex((prev) => (prev <= 0 ? MAX_INDEX : prev - 1))

    const el = trackRef.current
    if (el) {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
      const nextLeft = el.scrollLeft <= 4 ? maxScroll : Math.max(0, el.scrollLeft - 230)
      el.scrollTo({ left: nextLeft, behavior: 'smooth' })
    }
  }

  return (
    <section
      id="reviews"
      className="w-full scroll-mt-6 bg-cream py-4 sm:py-6 lg:py-7"
    >
      <div className="mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        <div className="rounded-[20px] border border-[#0e283e]/5 bg-[#eff2f6] px-3.5 py-4 sm:rounded-[28px] sm:px-7 sm:py-6 lg:rounded-[32px] lg:px-9 lg:py-6 xl:px-11">
          <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center lg:gap-7 xl:gap-9">
            {/* Left Intro + Arrows */}
            <div className="flex items-center justify-between gap-3 lg:w-[235px] lg:shrink-0 lg:flex-col lg:items-start lg:justify-center xl:w-[260px]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted sm:text-[11px]">
                  Guest Stories
                </p>
                <h2 className="mt-0.5 font-display text-[21px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:mt-1 sm:text-[28px] xl:text-[31px]">
                  What Our
                  <br className="hidden lg:inline" /> Guests Say
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:mt-3.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous review"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-forest/18 bg-white text-forest shadow-sm transition-all duration-200 hover:bg-cream-soft active:scale-95 sm:h-9 sm:w-9"
                >
                  <ArrowLeftIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next review"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-forest text-white shadow-sm transition-all duration-200 hover:bg-forest-deep active:scale-95 sm:h-9 sm:w-9"
                >
                  <ArrowRightIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>
            </div>

            {/* Mobile / Tablet swipeable row */}
            <div
              ref={trackRef}
              className="no-scrollbar -mx-3.5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3.5 pb-0.5 sm:-mx-7 sm:gap-3 sm:px-7 lg:hidden"
            >
              {REVIEWS.map((review) => (
                <ReviewCard key={review.name} review={review} />
              ))}
            </div>

            {/* Desktop smooth sliding momentum track (3 visible, slides smoothly on arrow click) */}
            <div className="hidden flex-1 overflow-hidden py-1 lg:block">
              <div
                className="flex transition-transform duration-700"
                style={{
                  transform: `translate3d(-${startIndex * (100 / DESKTOP_VISIBLE)}%, 0, 0)`,
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {REVIEWS.map((review) => (
                  <div
                    key={review.name}
                    className="w-1/3 shrink-0 px-2"
                  >
                    <ReviewCard review={review} desktopSlide />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
