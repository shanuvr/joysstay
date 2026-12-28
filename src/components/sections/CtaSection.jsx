import { useBooking } from '../../context/booking-context'
import { ArrowRightIcon } from '../hero/Icons'

export default function CtaSection() {
  const { openBooking } = useBooking()

  return (
    <section className="w-full bg-cream pb-9 pt-4 sm:pb-11 sm:pt-5 lg:pb-12 lg:pt-6">
      <div className="mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        <div className="relative overflow-hidden rounded-[22px] bg-[#0c2336] shadow-[0_18px_40px_rgba(10,31,50,0.18)] sm:rounded-[28px] lg:rounded-full">
          {/* Clean panoramic twilight sunset background (eagerly loaded, centered on sun & ridge) */}
          <img
            src="/pictures/cta_bg.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_47%]"
          />

          {/* Horizontal twilight vignette: readable edges, warm golden sunset glowing cleanly in center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(10,31,50,0.88) 0%, rgba(12,35,54,0.62) 32%, rgba(14,40,62,0.06) 58%, rgba(10,31,50,0.68) 84%, rgba(10,31,50,0.9) 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-4 px-5 py-5 sm:flex-row sm:items-center sm:px-9 sm:py-6 lg:px-16 lg:py-6">
            <div className="min-w-0">
              <h2 className="font-display text-[24px] font-medium leading-[1.12] tracking-[-0.01em] text-white sm:text-[28px] lg:text-[32px]">
                Ready for a Peaceful Getaway?
              </h2>
              <p className="mt-1.5 text-[13px] leading-[1.45] text-white/88 sm:text-[13.5px] lg:whitespace-nowrap lg:text-[14px]">
                Book your stay at JoysStay and experience comfort, calm and true relaxation.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openBooking({})}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#e8ce9c] px-5 py-2.5 text-[13px] font-semibold text-[#0d2235] shadow-[0_8px_20px_rgba(9,24,38,0.28)] transition-all duration-200 hover:bg-[#f2deb6] active:scale-[0.98] sm:px-6 sm:py-2.5 sm:text-[13.5px] lg:px-7 lg:py-3"
            >
              <span>Book Room Now</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
