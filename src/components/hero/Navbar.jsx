import { useState } from 'react'
import { ArrowRightIcon, CloseIcon, JoysStayLogo, MenuIcon, PhoneIcon } from './Icons'

const NAV_LINKS = [
  { label: 'Home', href: '#home', active: true },
  { label: 'Rooms', href: '/rooms', active: false },
  { label: 'Amenities', href: '#amenities', active: false },
  { label: 'Gallery', href: '#gallery', active: false },
  { label: 'About', href: '#about', active: false },
]

export default function Navbar({ onBookClick, onContactClick }) {
  const [activeLink, setActiveLink] = useState('Home')
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="relative z-30 w-full">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-[1440px] items-center justify-between px-5 pt-4 sm:px-8 lg:px-14 lg:pt-5"
      >
        {/* Brand Logo (sits inside the dark green organic shape on desktop) */}
        <a
          href="#home"
          className="group flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
        >
          <JoysStayLogo className="h-9 w-10 text-white transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-11" />
          <span className="text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]">
            JoysStay
          </span>
        </a>

        {/* Center Navigation Links (desktop) */}
        <div className="hidden items-center gap-1 lg:flex xl:gap-2 xl:pl-12">
          {NAV_LINKS.map((item) => {
            const isActive = activeLink === item.label
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  setActiveLink(item.label)
                }}
                className={`rounded-full px-5 py-2 text-[14px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-forest text-white shadow-sm'
                    : 'text-[#1E2722] hover:bg-forest/8 hover:text-forest'
                }`}
              >
                {item.label}
              </a>
            )
          })}
        </div>

        {/* Right Actions (desktop) */}
        <div className="hidden items-center gap-4 lg:flex xl:gap-6">
          <button
            type="button"
            onClick={onContactClick}
            className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#1E2722] transition-colors hover:text-forest"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1E2722]/15 bg-white/75 text-forest shadow-[0_2px_8px_rgba(12,36,32,0.05)] backdrop-blur-sm">
              <PhoneIcon className="h-4 w-4" />
            </span>
            <span>Contact Us</span>
          </button>

          <button
            type="button"
            onClick={onBookClick}
            className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-[#1E2722]/45 bg-white/45 px-5 py-2.5 text-[14px] font-semibold text-[#16211B] backdrop-blur-sm transition-all duration-200 hover:border-forest hover:bg-forest hover:text-white"
          >
            <span>Book Room</span>
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-forest/90 text-white backdrop-blur-md lg:hidden"
        >
          {mobileOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="absolute inset-x-4 top-[72px] z-50 rounded-3xl border border-forest/10 bg-[#faf4f0]/96 p-5 shadow-[0_20px_50px_rgba(12,36,32,0.18)] backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive = activeLink === item.label
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault()
                    setActiveLink(item.label)
                    setMobileOpen(false)
                  }}
                  className={`rounded-2xl px-4 py-2.5 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-forest text-white'
                      : 'text-[#1E2722] hover:bg-forest/8'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-forest/10 pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onContactClick?.()
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-forest/20 bg-white py-2.5 text-sm font-medium text-forest"
            >
              <PhoneIcon className="h-4 w-4" />
              <span>Contact Us</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false)
                onBookClick?.()
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-forest py-2.5 text-sm font-semibold text-white"
            >
              <span>Book Room</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}

