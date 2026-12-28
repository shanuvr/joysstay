import {
  BedDouble,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { JoysStayLogo } from '../components/hero/Icons'

const NAV_GROUPS = [
  {
    title: 'Main',
    items: [
      { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
      { id: 'bookings', label: 'Bookings', Icon: CalendarCheck, badge: 'New' },
      { id: 'rooms', label: 'Rooms', Icon: BedDouble },
    ],
  },
  {
    title: 'Manage',
    items: [
      { id: 'guests', label: 'Guests', Icon: Users },
      { id: 'settings', label: 'Settings', Icon: Settings },
    ],
  },
]

function SidebarBody({ activeTab, onSelect, onClose }) {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#13334e] via-[#0e283e] to-[#0a1e30] text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link
          to="/admin/dashboard"
          onClick={() => {
            onSelect('overview')
            onClose?.()
          }}
          className="flex items-center gap-2.5 text-white"
        >
          <JoysStayLogo className="h-8 w-9 text-[#e8ce9c]" />
          <div>
            <p className="text-[18px] font-bold leading-none tracking-[-0.02em]">
              JoysStay
            </p>
            <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#e8ce9c]/85">
              Admin Panel
            </p>
          </div>
        </Link>

        {/* Close button (mobile drawer only) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Admin navigation"
        className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map(({ id, label, Icon, badge }) => {
                const isActive = activeTab === id
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(id)
                        onClose?.()
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group relative flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-white/12 text-[#e8ce9c] shadow-sm'
                          : 'text-white/78 hover:bg-white/7 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#e8ce9c]"
                        />
                      )}
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                            isActive
                              ? 'text-[#e8ce9c]'
                              : 'text-white/60 group-hover:text-white'
                          }`}
                          strokeWidth={1.8}
                        />
                        <span>{label}</span>
                      </span>

                      {badge && (
                        <span className="rounded-full bg-[#e8ce9c]/18 px-2 py-0.5 text-[10px] font-semibold text-[#e8ce9c]">
                          {badge}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="border-t border-white/10 p-3">
        <Link
          to="/admin"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#e8ce9c]/90 transition-colors hover:bg-white/8 hover:text-[#f2deb6]"
        >
          <LogOut className="h-[17px] w-[17px]" strokeWidth={1.8} />
          <span>Sign Out</span>
        </Link>
      </div>
    </div>
  )
}

export default function AdminSidebar({ activeTab, onSelect, mobileOpen, onClose }) {
  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen, onClose])

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[252px] lg:shadow-[4px_0_24px_rgba(10,30,48,0.08)]">
        <SidebarBody activeTab={activeTab} onSelect={onSelect} />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-50 flex bg-[#091826]/60 backdrop-blur-[2px] lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[264px] max-w-[82vw] shadow-2xl"
          >
            <SidebarBody
              activeTab={activeTab}
              onSelect={onSelect}
              onClose={onClose}
            />
          </aside>
        </div>
      )}
    </>
  )
}

