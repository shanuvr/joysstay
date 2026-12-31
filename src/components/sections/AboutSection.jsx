import { HeartIcon, LeafIcon, ShieldCheckIcon } from '../hero/Icons'
import { DotGrid, EdgeSprig, LeafWatermark } from '../shared/PageDecor'

const HIGHLIGHTS = [
  { label: 'Peaceful Ambience', Icon: LeafIcon },
  { label: 'Warm Hospitality', Icon: HeartIcon },
  { label: 'Clean & Maintained', Icon: ShieldCheckIcon },
]

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative w-full scroll-mt-6 overflow-x-clip bg-cream py-9 sm:py-12 lg:py-14"
    >
      {/* Soft ambient organic tint behind collage & visible botanical framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-8 h-[320px] w-[380px] rounded-full bg-[#e4ebf3]/80 blur-3xl"
      />
      <DotGrid className="absolute left-3 bottom-10 w-[68px] text-[#0e283e]/16 sm:left-6 sm:w-[84px] lg:left-8 lg:bottom-12 lg:w-[96px]" />
      <EdgeSprig
        side="right"
        angle={165}
        size={1.25}
        opacity={0.9}
        className="absolute -right-4 bottom-6 z-20 hidden w-[142px] md:block lg:-right-4 lg:w-[162px]"
      />
      <EdgeSprig
        side="right"
        angle={162}
        size={0.95}
        opacity={0.9}
        className="absolute -right-1 top-2 z-20 w-[108px] md:hidden"
      />
      <LeafWatermark className="absolute -bottom-3 right-2 w-[96px] -rotate-12 text-[#c9a35f]/28 lg:-bottom-6 lg:right-[6%] lg:w-[155px] lg:text-[#c9a35f]/25" />

      <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-0 xl:gap-x-16">
          {/* Eyebrow + Heading + Description (above photo on mobile, top-right on desktop) */}
          <div className="order-1 lg:col-start-2 lg:row-start-1 lg:max-w-[500px] lg:self-end">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted sm:text-[12px]">
              About JoysStay
            </p>
            <h2 className="mt-2 font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:mt-2.5 sm:text-[38px] xl:text-[42px]">
              A Home Away
              <br />
              from Home
            </h2>
            <p className="mt-3 text-[14px] leading-[1.64] text-ink-muted sm:mt-4 sm:text-[15.5px]">
              JoysStay is a boutique rental home thoughtfully designed for travelers
              who value comfort, privacy, and a peaceful stay paired with genuine
              warmth and hospitality.
            </p>
          </div>

          {/* Overlapping 3-Photo Collage (middle on mobile, left spanning both rows on desktop) */}
          <div className="relative order-2 mx-auto w-full max-w-[600px] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:max-w-none">
            <div className="relative aspect-[16/11] w-full">
              {/* Primary large image */}
              <div className="absolute left-0 top-0 h-[84%] w-[78%] overflow-hidden rounded-[22px] bg-cream-soft shadow-[0_18px_42px_rgba(14,40,62,0.12)] sm:rounded-[28px]">
                <img
                  src="/pictures/hero_joysstay.jpg"
                  alt="JoysStay Boutique Rental Home warm illuminated entrance at dusk"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>

              {/* Top-right overlapping framed photo — positioned to keep the JoysStay sign clear */}
              <div className="absolute right-0 top-[20%] z-10 h-[40%] w-[39%] overflow-hidden rounded-[16px] border-[4px] border-cream bg-cream-soft shadow-[0_16px_36px_rgba(14,40,62,0.16)] sm:rounded-[22px] sm:border-[6px]">
                <img
                  src="/pictures/room1.png"
                  alt="Bright deluxe bedroom at JoysStay with navy accents"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>

              {/* Bottom overlapping framed photo */}
              <div className="absolute bottom-0 left-[29%] z-20 h-[37%] w-[47%] overflow-hidden rounded-[16px] border-[4px] border-cream bg-cream-soft shadow-[0_16px_36px_rgba(14,40,62,0.16)] sm:rounded-[20px] sm:border-[6px]">
                <img
                  src="/pictures/room3.jpg"
                  alt="Cozy cottage room with warm bedside lighting at JoysStay"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>
          </div>

          {/* 3 Value Highlights — single horizontal row on mobile AND desktop */}
          <div className="order-3 mt-1 grid w-full grid-cols-3 gap-2.5 sm:mt-4 sm:gap-4 lg:col-start-2 lg:row-start-2 lg:mt-7 lg:max-w-[500px] lg:self-start">
            {HIGHLIGHTS.map(({ label, Icon }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-2xl border border-forest/8 bg-white/70 px-2 py-3 text-center shadow-[0_4px_14px_rgba(14,40,62,0.04)] sm:flex-row sm:items-center sm:gap-3 sm:border-0 sm:bg-transparent sm:p-0 sm:text-left sm:shadow-none"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-forest/12 bg-[#0e283e]/8 text-[#173e5e] sm:h-11 sm:w-11">
                  <Icon className="h-[17px] w-[17px] sm:h-[20px] sm:w-[20px]" />
                </span>
                <span className="text-[11px] font-semibold leading-tight text-ink sm:text-[13px] sm:leading-snug">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
