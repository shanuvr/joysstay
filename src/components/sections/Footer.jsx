import { Mail, MapPin, Phone } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import {
  FacebookIcon,
  InstagramIcon,
  WhatsappIcon,
} from '../hero/Icons'

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Rooms', to: '/rooms' },
  { label: 'Find My Booking', to: '/find-booking' },
  { label: 'Amenities', href: '#amenities' },
  { label: 'Gallery', href: '#gallery' },
]

const ABOUT_LINKS = [
  { label: 'About JoysStay', href: '#about' },
  { label: 'Guest Stories', href: '#reviews' },
  { label: 'Book a Room', to: '/rooms' },
]

// Replace these placeholder URLs with your real social profile links.
const SOCIALS = [
  { label: 'Instagram', href: '#', Icon: InstagramIcon },
  { label: 'Facebook', href: '#', Icon: FacebookIcon },
  { label: 'WhatsApp', href: '#', Icon: WhatsappIcon },
]

export default function Footer() {
  const { pathname } = useLocation()
  const hashHref = (hash) => (pathname === '/' ? hash : `/${hash}`)

  return (
    <footer className="w-full bg-[#0b1f31] text-white">
      <div className="mx-auto max-w-[1536px] px-4 pb-6 pt-9 sm:px-8 sm:pt-11 lg:px-10 lg:pt-12 xl:px-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 lg:grid-cols-[1.4fr_0.85fr_0.85fr_1.2fr_0.95fr] lg:gap-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <a href={hashHref('#home')} className="inline-flex items-center">
              <img
                src="/pictures/joysstay-logo-white.png"
                alt="JoysStay — Comfort Stay Always"
                className="h-[46px] w-auto object-contain sm:h-[50px]"
              />
            </a>
            <p className="mt-2.5 max-w-[270px] text-[13px] leading-[1.6] text-white/65">
              A boutique rental home designed for comfort, privacy, and warm hospitality.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[13px] font-semibold tracking-wide text-[#e8ce9c]">
              Quick Links
            </h3>
            <ul className="mt-2.5 space-y-2 text-[13px] text-white/75">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  {link.to ? (
                    <Link
                      to={link.to}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={hashHref(link.href)}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="text-[13px] font-semibold tracking-wide text-[#e8ce9c]">
              About
            </h3>
            <ul className="mt-2.5 space-y-2 text-[13px] text-white/75">
              {ABOUT_LINKS.map((link) => (
                <li key={link.label}>
                  {link.to ? (
                    <Link
                      to={link.to}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={hashHref(link.href)}
                      className="transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 sm:col-span-1">
            <h3 className="text-[13px] font-semibold tracking-wide text-[#e8ce9c]">
              Contact
            </h3>
            <ul className="mt-2.5 space-y-2.5 text-[13px] text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e8ce9c]/85" strokeWidth={1.7} />
                <span>Patturaikkal, Thrissur, Kerala 680002</span>
              </li>
              <li>
                <a
                  href="tel:+918078882254"
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#e8ce9c]/85" strokeWidth={1.7} />
                  <span>+91 80788 82254</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@joysstay.com"
                  className="flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#e8ce9c]/85" strokeWidth={1.7} />
                  <span>hello@joysstay.com</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Socials — Instagram, Facebook, WhatsApp only */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h3 className="text-[13px] font-semibold tracking-wide text-[#e8ce9c]">
              Follow Us
            </h3>
            <div className="mt-3 flex items-center gap-2.5">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/6 text-white/85 transition-all duration-200 hover:border-[#e8ce9c]/60 hover:bg-[#e8ce9c] hover:text-[#0b1f31]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2.5 border-t border-white/10 pt-5 text-[12px] text-white/55 sm:flex-row">
          <p>© {new Date().getFullYear()} JoysStay. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="transition-colors hover:text-white/85">
              Privacy Policy
            </a>
            <span className="text-white/25">|</span>
            <a href="#" className="transition-colors hover:text-white/85">
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
