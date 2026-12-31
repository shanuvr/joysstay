import { Menu } from 'lucide-react'
import { useState } from 'react'
import AdminSidebar from './AdminSidebar'
import BookingCalendarWorkspace from './BookingCalendarWorkspace'
import GuestsWorkspace from './GuestsWorkspace'
import OverviewWorkspace from './OverviewWorkspace'
import RoomStatusWorkspace from './RoomStatusWorkspace'
import RoomsWorkspace from './RoomsWorkspace'
import SettingsWorkspace from './SettingsWorkspace'

const TAB_META = {
  overview: {
    eyebrow: 'Overview',
    title: 'Welcome back',
    description: 'Track bookings, room status, and daily operations for JoysStay.',
  },
  occupancy: {
    eyebrow: 'Live operations',
    title: 'Occupancy',
    description: 'See which rooms are occupied, arriving, checking out, or free today.',
  },
  bookings: {
    eyebrow: 'Reservations',
    title: 'Bookings',
    description: 'Monthly booking calendar to mark rooms booked and manage reservations.',
  },
  rooms: {
    eyebrow: 'Inventory',
    title: 'Rooms',
    description: 'Enable or disable rooms for the selected date range.',
  },
  guests: {
    eyebrow: 'Directory',
    title: 'Guests',
    description: 'View guest contact details, past stays, and special requests.',
  },
  settings: {
    eyebrow: 'Configuration',
    title: 'Settings',
    description: 'Update contact details, social links, check-in timings, and policies.',
  },
}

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
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#0e283e]/8 bg-cream/92 px-4 py-3 backdrop-blur-md sm:px-8">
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
              <h1 className="font-display text-[20px] font-semibold leading-tight text-ink sm:text-[23px]">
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
        <main className="flex-1 px-4 py-4 sm:px-8 sm:py-4">
          {activeTab !== 'occupancy' &&
            activeTab !== 'bookings' &&
            activeTab !== 'rooms' &&
            activeTab !== 'guests' &&
            activeTab !== 'settings' && (
              <p className="max-w-[560px] text-[14px] leading-relaxed text-ink-muted">
                {meta.description}
              </p>
            )}

          {activeTab === 'overview' ? (
            <OverviewWorkspace onNavigate={setActiveTab} />
          ) : activeTab === 'occupancy' ? (
            <RoomStatusWorkspace />
          ) : activeTab === 'bookings' ? (
            <BookingCalendarWorkspace />
          ) : activeTab === 'rooms' ? (
            <RoomsWorkspace />
          ) : activeTab === 'guests' ? (
            <GuestsWorkspace />
          ) : (
            <SettingsWorkspace />
          )}
        </main>
      </div>
    </div>
  )
}
