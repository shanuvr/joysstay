import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { DotGrid, LeafWatermark } from '../shared/PageDecor'

const ADDRESS =
  'Unique Ardent, Wariyam Line, Patturaikkal, Thrissur, Kerala 680002'
const PHONE_DISPLAY = '+91 80788 82254'
const PHONE_TEL = 'tel:+918078882254'
const EMAIL = 'hello@joysstay.com'
const MAPS_QUERY = encodeURIComponent(
  'Joys Stay, Unique Ardent, Wariyam Line, Patturaikkal, Thrissur, Kerala 680002',
)
const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${MAPS_QUERY}&t=&z=16&ie=UTF8&iwloc=&output=embed`
const MAPS_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`

const CONTACT_ITEMS = [
  {
    label: 'Address',
    value: ADDRESS,
    href: MAPS_DIRECTIONS_URL,
    external: true,
    Icon: MapPin,
    wide: true,
  },
  {
    label: 'Phone',
    value: PHONE_DISPLAY,
    href: PHONE_TEL,
    Icon: Phone,
  },
  {
    label: 'Email',
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    Icon: Mail,
  },
  {
    label: 'Front Desk',
    value: '24/7 Support',
    secondary: 'Check-in 2:00 PM · Check-out 11:00 AM',
    Icon: Clock,
    wide: true,
  },
]

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="relative w-full scroll-mt-6 overflow-x-clip bg-cream py-4 sm:py-5 lg:py-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-2 h-[220px] w-[260px] rounded-full bg-[#e4ebf3]/70 blur-3xl"
      />
      <DotGrid className="absolute bottom-2 right-4 w-[72px] text-[#c9a35f]/30 sm:right-8 sm:w-[86px]" />

      <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
        <div className="overflow-hidden rounded-[22px] border border-[#0e283e]/8 bg-white shadow-[0_14px_36px_rgba(14,40,62,0.06)] sm:rounded-[28px]">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-4 sm:p-6 lg:p-7 xl:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8f7443]">
                    Contact Us
                  </p>
                  <h2 className="mt-1.5 font-display text-[24px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[28px] xl:text-[30px]">
                    Find Us &amp; Reach Out
                  </h2>
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#0e283e]/10 bg-cream px-2.5 py-1 text-[10.5px] font-semibold text-ink-muted sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Open 24/7
                </span>
              </div>

              <p className="mt-2 max-w-[480px] text-[13px] leading-[1.55] text-ink-muted">
                Located in Patturaikkal, just minutes from Poonkunnam Railway
                Station in Thrissur.
              </p>

              <ul className="mt-4 grid grid-cols-1 gap-x-5 gap-y-3 sm:mt-5 sm:grid-cols-2">
                {CONTACT_ITEMS.map(
                  ({ label, value, secondary, href, external, Icon, wide }) => {
                    const content = (
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-forest/10 bg-[#0e283e]/8 text-[#173e5e] transition-colors group-hover:bg-[#102c44] group-hover:text-[#e8ce9c]">
                          <Icon className="h-[15px] w-[15px]" strokeWidth={1.8} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8f7443]">
                            {label}
                          </p>
                          <p className="mt-0.5 text-[12.5px] font-medium leading-[1.45] text-ink sm:text-[13px]">
                            {value}
                          </p>
                          {secondary && (
                            <p className="mt-0.5 text-[11.5px] leading-[1.4] text-ink-muted">
                              {secondary}
                            </p>
                          )}
                        </div>
                      </div>
                    )

                    return (
                      <li key={label} className={wide ? 'sm:col-span-2' : undefined}>
                        {href ? (
                          <a
                            href={href}
                            target={external ? '_blank' : undefined}
                            rel={external ? 'noopener noreferrer' : undefined}
                            className="group -m-1 block rounded-xl p-1 transition-colors hover:bg-cream-soft/70"
                          >
                            {content}
                          </a>
                        ) : (
                          <div className="-m-1 p-1">{content}</div>
                        )}
                      </li>
                    )
                  },
                )}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5">
                <a
                  href={MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#173e5e] to-[#0e283e] px-4 py-2 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_rgba(14,40,62,0.18)] transition-all hover:from-[#1d4b70] hover:to-[#12324d] active:scale-[0.98] sm:px-5 sm:py-2.5"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </a>

                <a
                  href={PHONE_TEL}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-forest/30 px-4 py-2 text-[12.5px] font-semibold text-ink transition-all hover:border-forest hover:bg-forest hover:text-white active:scale-[0.98] sm:px-5 sm:py-2.5"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            <div className="relative overflow-hidden border-t border-[#0e283e]/8 bg-gradient-to-br from-[#edf2f7] via-[#e6edf4] to-[#f6f1e8] p-3 sm:p-4 lg:rounded-r-[27px] lg:border-l lg:border-t-0 lg:p-5">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <DotGrid className="absolute left-3 top-3 w-[64px] text-[#0e283e]/10" />
                <span className="absolute -right-16 -top-16 h-[190px] w-[190px] rounded-full border border-white/80" />
                <span className="absolute -right-9 -top-9 h-[126px] w-[126px] rounded-full border border-[#0e283e]/8" />
                <span className="absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#0e283e]/8" />
                <LeafWatermark className="absolute -bottom-5 -right-2 w-[118px] rotate-12 text-[#102c44]/[0.07]" />
              </div>

              <div className="relative z-10 flex h-full flex-col">
                <div className="relative ml-auto h-[140px] w-[88%] max-w-[460px] overflow-hidden rounded-[16px] border border-white/90 bg-[#dfe7ef] shadow-[0_14px_30px_rgba(10,31,50,0.15)] sm:h-[170px] sm:rounded-[18px] lg:h-[190px]">
                  <iframe
                    title="JoysStay Thrissur Location Map"
                    src={MAPS_EMBED_URL}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                  />

                  <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2 rounded-xl border border-[#0e283e]/10 bg-white/94 px-2 py-1.5 shadow-[0_8px_18px_rgba(10,31,50,0.14)] backdrop-blur-md">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#102c44] text-[#e8ce9c]">
                      <MapPin className="h-3 w-3" />
                    </span>
                    <p className="truncate text-[11px] font-bold leading-tight text-ink">
                      Joys Stay · Patturaikkal
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex items-end justify-between gap-3 px-0.5 pt-2.5 sm:px-1 sm:pt-3">
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#8f7443]">
                      Location
                    </p>
                    <p className="mt-0.5 font-display text-[15px] font-semibold leading-tight text-ink sm:text-[17px]">
                      Patturaikkal, Thrissur
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      Kerala · India
                    </p>
                  </div>
                  <div className="hidden shrink-0 items-center gap-1.5 pb-1 sm:flex">
                    <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#c9a35f]/80" />
                    <span className="h-1.5 w-1.5 rotate-45 border border-[#c9a35f] bg-[#e8ce9c]/60" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
