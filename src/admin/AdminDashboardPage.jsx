import { ArrowLeft, BedDouble, CalendarCheck, LogOut, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { JoysStayLogo } from '../components/hero/Icons'

const STATS = [
  { label: 'Total Rooms', value: '3', Icon: BedDouble },
  { label: 'Upcoming Bookings', value: '0', Icon: CalendarCheck },
  { label: 'Active Guests', value: '0', Icon: Users },
]

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Top Header */}
      <header className="border-b border-[#0e283e]/10 bg-[#0e283e] text-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2.5">
            <JoysStayLogo className="h-8 w-9 text-[#e8ce9c]" />
            <div>
              <p className="text-[18px] font-bold leading-none tracking-[-0.02em]">
                JoysStay
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#e8ce9c]/85">
                Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-white/15 sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Website</span>
              <span className="sm:hidden">Site</span>
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e8ce9c] px-3.5 py-2 text-[12.5px] font-semibold text-[#0e283e] transition-colors hover:bg-[#f2deb6] sm:px-4"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mb-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8f7443]">
            Overview
          </p>
          <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-tight text-ink sm:text-[36px]">
            Welcome back
          </h1>
          <p className="mt-1 text-[14px] text-ink-muted">
            Manage rooms, bookings, and availability for JoysStay.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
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

        {/* Placeholder workspace card */}
        <div className="mt-7 rounded-[24px] border border-dashed border-[#0e283e]/18 bg-white/75 p-8 text-center sm:p-12">
          <p className="font-display text-[22px] font-semibold text-ink">
            Bookings &amp; Room Management
          </p>
          <p className="mx-auto mt-2 max-w-[420px] text-[14px] leading-relaxed text-ink-muted">
            Your dashboard page is ready. Tell me what you&apos;d like to build
            here next — bookings table, room pricing editor, or availability calendar.
          </p>
        </div>
      </main>
    </div>
  )
}

