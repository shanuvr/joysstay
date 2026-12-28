import {
  BedDouble,
  CalendarCheck,
  Menu,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import AdminSidebar from './AdminSidebar'

const TAB_META = {
  overview: {
    eyebrow: 'Overview',
    title: 'Welcome back',
    description: 'Track bookings, room status, and daily operations for JoysStay.',
  },
  bookings: {
    eyebrow: 'Reservations',
    title: 'Bookings',
    description: 'Review incoming reservations, check-ins, check-outs, and booking status.',
  },
  availability: {
    eyebrow: 'Calendar',
    title: 'Availability',
    description: 'Manage blocked dates, seasonal pricing, and open room nights.',
  },
  rooms: {
    eyebrow: 'Inventory',
    title: 'Rooms',
    description: 'Update room details, guest capacity, nightly rates, and photos.',
  },
  guests: {
    eyebrow: 'Directory',
    title: 'Guests',
    description: 'View guest contact details, past stays, and special requests.',
  },
  gallery: {
    eyebrow: 'Media',
    title: 'Gallery',
    description: 'Organize photos featured across the hero slider and gallery section.',
  },
  settings: {
    eyebrow: 'Configuration',
    title: 'Settings',
    description: 'Update contact details, social links, check-in timings, and policies.',
  },
}

const STATS = [
  { label: 'Total Rooms', value: '3', Icon: BedDouble },
  { label: 'Upcoming Bookings', value: '0', Icon: CalendarCheck },
  { label: 'Active Guests', value: '0', Icon: Users },
]

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const meta = TAB_META[activeTab] ?? TAB_META.overview

  return (
    <div className="min-h-screen bg-cream">
      <AdminSidebar
        activeTab={activeTab}
        onSelect={setActiveTab}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Right Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-[252px]">
        {/* Clean Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#0e283e]/8 bg-cream/92 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#0e283e]/12 bg-white text-[#0e283e] shadow-sm transition-colors hover:bg-cream-soft lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8f7443]">
                {meta.eyebrow}
              </p>
              <h1 className="font-display text-[22px] font-semibold leading-tight text-ink sm:text-[26px]">
                {meta.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-right text-[12.5px] sm:block">
              <b className="block font-semibold text-ink">Admin</b>
              <span className="text-ink-muted">JoysStay</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0e283e]/12 bg-[#102c44] text-[12px] font-semibold text-[#e8ce9c]">
              JS
            </span>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <p className="max-w-[560px] text-[14px] leading-relaxed text-ink-muted">
            {meta.description}
          </p>

          {activeTab === 'overview' && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
              {STATS.map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-4 rounded-[20px] border border-[#0e283e]/8 bg-white p-5 shadow-[0_8px_24px_rgba(14,40,62,0.05)]"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0e283e]/8 text-[#173e5e]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-medium text-ink-muted">
                      {label}
                    </p>
                    <p className="mt-0.5 text-[24px] font-bold leading-none text-ink tabular-nums">
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Contextual section placeholder ready to build next */}
          <div className="mt-6 rounded-[24px] border border-dashed border-[#0e283e]/18 bg-white/75 p-8 text-center sm:p-12">
            <p className="font-display text-[22px] font-semibold text-ink">
              {meta.title} workspace
            </p>
            <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-relaxed text-ink-muted">
              This section is ready to build next. Say which tab you want first
              (for example, <b>Bookings</b> or <b>Rooms</b>) and I&apos;ll wire it up.
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
