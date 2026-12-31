import { Bath, Coffee } from 'lucide-react'
import {
  AcIcon,
  ParkingIcon,
  ShieldCheckIcon,
  WifiIcon,
} from '../hero/Icons'
import { EdgeSprig } from '../shared/PageDecor'

const AMENITIES = [
  { label: 'Free Wi-Fi', Icon: WifiIcon },
  { label: 'Free Parking', Icon: ParkingIcon },
  { label: 'AC Rooms', Icon: AcIcon },
  { label: 'Private Bath', Icon: Bath },
  { label: 'Tea Kettle', Icon: Coffee },
  { label: 'Safe & Secure', Icon: ShieldCheckIcon },
]

export default function AmenitiesSection() {
  return (
    <section
      id="amenities"
      className="relative w-full scroll-mt-6 overflow-x-clip bg-cream py-4 sm:py-6 lg:py-7"
    >
      {/* Soft edge botanical sprig peeking from the left just like the reference */}
      <EdgeSprig
        side="left"
        angle={18}
        size={1.28}
        opacity={0.92}
        className="absolute -left-4 -top-10 z-20 hidden w-[135px] md:block lg:-left-4 lg:w-[160px]"
      />
      <EdgeSprig
        side="left"
        angle={16}
        size={0.98}
        opacity={0.92}
        className="absolute -left-1 -top-8 z-20 w-[112px] md:hidden"
      />

      <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#173e5e] via-[#102c44] to-[#0a1f32] px-5 py-7 shadow-[0_22px_50px_rgba(10,31,50,0.18)] sm:rounded-[34px] sm:px-8 sm:py-9 lg:rounded-[40px] lg:px-10 lg:py-9 xl:px-12">
          {/* Subtle top-right ambient glow for depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#e8ce9c]/8 blur-3xl"
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-7 xl:gap-10">
            {/* Left Copy */}
            <div className="max-w-[340px] lg:w-[270px] lg:shrink-0 xl:w-[320px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e2c693] sm:text-[12px]">
                Amenities
              </p>
              <h2 className="mt-2 font-display text-[26px] font-medium leading-[1.15] tracking-[-0.01em] text-white sm:text-[30px] xl:text-[32px]">
                Everything You Need
                <br />
                for a Comfortable Stay
              </h2>
            </div>

            {/* Right 6 Amenity Tiles — crisp uniform height, single-line labels */}
            <div className="grid flex-1 grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6 lg:gap-2.5 xl:gap-3.5">
              {AMENITIES.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="group flex h-[92px] flex-col items-center justify-center rounded-[16px] border border-[#e8ce9c]/16 bg-white/[0.06] px-2 text-center backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#e8ce9c]/40 hover:bg-white/[0.11] sm:h-[104px] sm:rounded-[18px] lg:h-[106px] xl:h-[112px]"
                >
                  <Icon className="h-[22px] w-[22px] shrink-0 text-[#e8ce9c] transition-transform duration-200 group-hover:scale-110 sm:h-6 sm:w-6" />
                  <span className="mt-2.5 whitespace-nowrap text-[10.5px] font-medium leading-none tracking-[0.01em] text-white/94 sm:mt-3 sm:text-[11.5px] xl:text-[12.5px]">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
