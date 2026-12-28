import {
  ArrowRight,
  Banknote,
  BedDouble,
  CalendarCheck,
  Clock,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ADMIN_ROOMS, BOOKINGS_STORAGE_KEY } from '../data/adminRooms'
import { ROOMS } from '../data/rooms'
import {
  formatDisplayDate,
  formatINR,
  todayISO,
} from '../utils/booking'

const ROOM_TYPE_COLORS = {
  'deluxe-room': '#173e5e',
  'family-suite': '#c8861a',
  'cottage-room': '#2e7d5b',
}

const STATUS_META = {
  staying: {
    label: 'Staying',
    pill: 'border-[#b9dfc7] bg-[#eaf7ee] text-[#1f6b48]',
    dot: 'bg-[#2e7d5b]',
  },
  upcoming: {
    label: 'Upcoming',
    pill: 'border-[#bfd5e8] bg-[#edf5fb] text-[#1d4e74]',
    dot: 'bg-[#2f6f9f]',
  },
  past: {
    label: 'Past',
    pill: 'border-[#d3dbe2] bg-[#eef1f4] text-[#475467]',
    dot: 'bg-[#667085]',
  },
}

function readStoredBookings() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getGuestName(booking) {
  const guest = booking?.guest || {}
  return (
    [guest.firstName, guest.lastName]
      .filter(Boolean)
      .join(' ')
      .trim() || 'Guest'
  )
}

function getInitials(name) {
  return (
    String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'G'
  )
}

function getBookingStayState(booking, today = todayISO()) {
  const checkIn = booking?.stay?.checkIn
  const checkOut = booking?.stay?.checkOut
  if (!checkIn || !checkOut) return 'past'
  if (checkIn <= today && checkOut > today) return 'staying'
  if (checkIn > today) return 'upcoming'
  return 'past'
}

function formatCompactINR(value) {
  const number = Number(value) || 0
  if (number >= 10000000) return `₹${(number / 10000000).toFixed(1)}Cr`
  if (number >= 100000) return `₹${(number / 100000).toFixed(1)}L`
  if (number >= 1000) return `₹${Math.round(number / 1000)}k`
  return `₹${number}`
}

function buildTrendData(bookings) {
  const now = new Date()
  const buckets = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (5 - index),
      1,
    )
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
      bookings: 0,
      revenue: 0,
    }
  })
  const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]))

  bookings.forEach((booking) => {
    const sourceDate = String(
      booking?.createdAt || booking?.stay?.checkIn || '',
    ).slice(0, 7)
    const bucket = bucketMap.get(sourceDate)
    if (!bucket) return
    bucket.bookings += 1
    bucket.revenue += Number(booking?.pricing?.total) || 0
  })

  return buckets
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-xl border border-[#0e283e]/10 bg-white/95 px-3 py-2 shadow-[0_10px_30px_rgba(14,40,62,0.14)] backdrop-blur">
      {label && (
        <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          {label}
        </p>
      )}
      <div className="mt-1 space-y-0.5">
        {payload.map((entry) => (
          <p
            key={entry.dataKey ?? entry.name}
            className="flex items-center gap-1.5 text-[10.5px] font-semibold text-ink"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: entry.color || entry.payload?.color,
              }}
            />
            <span className="text-ink-muted">{entry.name}:</span>
            {entry.dataKey === 'revenue'
              ? formatINR(entry.value)
              : entry.value}
          </p>
        ))}
      </div>
    </div>
  )
}

function KpiCard({ label, value, detail, Icon, iconClass, glowClass }) {
  return (
    <div className="relative overflow-hidden rounded-[20px] border border-[#0e283e]/8 bg-white p-3 shadow-[0_8px_24px_rgba(14,40,62,0.05)] sm:p-4">
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full blur-2xl ${glowClass}`}
      />
      <div className="relative flex items-start justify-between gap-2">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${iconClass}`}
        >
          <Icon
            className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
            strokeWidth={1.8}
          />
        </span>
      </div>
      <div className="relative">
        <p className="mt-2.5 truncate text-[19px] font-bold leading-none text-ink tabular-nums sm:mt-3 sm:text-[25px]">
          {value}
        </p>
        <p className="mt-1.5 text-[10.5px] font-semibold leading-tight text-ink sm:text-[11.5px]">
          {label}
        </p>
        <p className="mt-0.5 truncate text-[9px] text-ink-muted sm:text-[9.5px]">
          {detail}
        </p>
      </div>
    </div>
  )
}

function Panel({ title, description, action, children, className = '' }) {
  return (
    <section
      className={`rounded-[20px] border border-[#0e283e]/8 bg-white p-3 shadow-[0_8px_24px_rgba(14,40,62,0.05)] sm:p-4 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-[17px] font-semibold leading-tight text-ink sm:text-[18px]">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[10.5px] leading-snug text-ink-muted">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.past
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] sm:text-[8.5px] ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

export default function OverviewWorkspace({ onNavigate }) {
  const [bookings, setBookings] = useState(readStoredBookings)

  const refreshBookings = useCallback(() => {
    setBookings(readStoredBookings())
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === BOOKINGS_STORAGE_KEY) refreshBookings()
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('focus', refreshBookings)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('focus', refreshBookings)
    }
  }, [refreshBookings])

  const metrics = useMemo(() => {
    const today = todayISO()
    const validBookings = bookings.filter(
      (booking) => booking?.stay?.checkIn && booking?.stay?.checkOut,
    )
    const guestKeys = new Set()
    const guestStayCounts = new Map()
    let revenue = 0
    let upcoming = 0
    let staying = 0
    let arrivalsToday = 0
    let departuresToday = 0

    validBookings.forEach((booking) => {
      const guest = booking.guest || {}
      const guestKey =
        String(guest.email || '').trim().toLowerCase() ||
        String(booking.mobile || '').trim() ||
        getGuestName(booking).toLowerCase()
      guestKeys.add(guestKey)
      guestStayCounts.set(guestKey, (guestStayCounts.get(guestKey) || 0) + 1)

      revenue += Number(booking?.pricing?.total) || 0

      const state = getBookingStayState(booking, today)
      if (state === 'staying') staying += 1
      if (state === 'upcoming') upcoming += 1
      if (booking.stay.checkIn === today) arrivalsToday += 1
      if (booking.stay.checkOut === today) departuresToday += 1
    })

    const returningGuests = Array.from(guestStayCounts.values()).filter(
      (count) => count > 1,
    ).length

    return {
      today,
      totalBookings: validBookings.length,
      totalGuests: guestKeys.size,
      returningGuests,
      revenue,
      upcoming,
      staying,
      arrivalsToday,
      departuresToday,
    }
  }, [bookings])

  const trendData = useMemo(() => buildTrendData(bookings), [bookings])

  const roomMix = useMemo(() => {
    const counts = new Map()
    bookings.forEach((booking) => {
      const room = booking?.stay?.room || {}
      const key = room.id || 'other'
      if (!counts.has(key)) {
        counts.set(key, {
          key,
          name: room.name || 'Other',
          value: 0,
          color: ROOM_TYPE_COLORS[key] || '#8b98a6',
        })
      }
      counts.get(key).value += 1
    })
    return Array.from(counts.values()).filter((item) => item.value > 0)
  }, [bookings])

  const mixTotal = roomMix.reduce((total, item) => total + item.value, 0)
  const roomTypeLegend = ROOMS.map((room) => {
    const matching = roomMix.find((item) => item.key === room.id)
    return {
      id: room.id,
      name: room.name,
      value: matching?.value || 0,
      color: ROOM_TYPE_COLORS[room.id] || '#8b98a6',
    }
  })

  const recentBookings = useMemo(
    () =>
      [...bookings]
        .filter((booking) => booking?.stay?.checkIn && booking?.stay?.checkOut)
        .sort(
          (a, b) =>
            String(b.createdAt || b.stay.checkIn).localeCompare(
              String(a.createdAt || a.stay.checkIn),
            ) ||
            String(b.stay.checkIn).localeCompare(String(a.stay.checkIn)),
        )
        .slice(0, 5),
    [bookings],
  )

  const kpis = [
    {
      label: 'Total rooms',
      value: ADMIN_ROOMS.length,
      detail: `Across ${ROOMS.length} room types`,
      Icon: BedDouble,
      iconClass: 'bg-[#173e5e]/10 text-[#173e5e]',
      glowClass: 'bg-[#173e5e]/8',
    },
    {
      label: 'Total bookings',
      value: metrics.totalBookings,
      detail: `${metrics.upcoming} upcoming`,
      Icon: CalendarCheck,
      iconClass: 'bg-[#c8861a]/14 text-[#9a6515]',
      glowClass: 'bg-[#c8861a]/10',
    },
    {
      label: 'Guests',
      value: metrics.totalGuests,
      detail: `${metrics.returningGuests} returning`,
      Icon: Users,
      iconClass: 'bg-[#2e7d5b]/12 text-[#1f6b48]',
      glowClass: 'bg-[#2e7d5b]/10',
    },
    {
      label: 'Revenue',
      value: formatINR(metrics.revenue),
      detail: `${metrics.totalBookings} ${
        metrics.totalBookings === 1 ? 'booking' : 'bookings'
      }`,
      Icon: Banknote,
      iconClass: 'bg-[#2f6f9f]/12 text-[#1d4e74]',
      glowClass: 'bg-[#2f6f9f]/10',
    },
  ]

  const todayLabel = formatDisplayDate(metrics.today, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <div className="mt-3 space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Panel
          title="Booking activity"
          description="Reservations created and revenue over the last 6 months."
          action={
            <span className="inline-flex items-center gap-1 rounded-full border border-[#cde8d6] bg-[#f2faf5] px-2.5 py-1 text-[9.5px] font-semibold text-[#1f6b48]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2e7d5b]" />
              {metrics.totalBookings} total
            </span>
          }
        >
          <div className="relative mt-3 h-[220px] w-full sm:h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={trendData}
                margin={{ top: 8, right: 0, left: -14, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#ede5d9"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8b7c69', fontSize: 10, fontWeight: 600 }}
                  dy={8}
                />
                <YAxis
                  yAxisId="bookings"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                  tick={{ fill: '#8b7c69', fontSize: 10 }}
                />
                <YAxis
                  yAxisId="revenue"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  width={44}
                  tickFormatter={formatCompactINR}
                  tick={{ fill: '#8b7c69', fontSize: 10 }}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ fill: 'rgba(14,40,62,0.04)' }}
                />
                <Bar
                  yAxisId="bookings"
                  dataKey="bookings"
                  name="Bookings"
                  fill="#173e5e"
                  radius={[7, 7, 2, 2]}
                  maxBarSize={26}
                />
                <Line
                  yAxisId="revenue"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#c8861a"
                  strokeWidth={2.5}
                  dot={{ r: 0 }}
                  activeDot={{
                    r: 4,
                    strokeWidth: 2,
                    stroke: '#ffffff',
                    fill: '#c8861a',
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>

            {metrics.totalBookings === 0 && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-white/60 px-4 text-center backdrop-blur-[1px]">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0e283e]/8 text-[#173e5e]">
                  <CalendarCheck className="h-4 w-4" />
                </span>
                <p className="mt-2 text-[12.5px] font-semibold text-ink">
                  No booking activity yet
                </p>
                <p className="mt-0.5 max-w-[260px] text-[10px] leading-snug text-ink-muted">
                  Monthly bookings and revenue will appear here once guests
                  start reserving.
                </p>
              </div>
            )}
          </div>
        </Panel>

        <Panel
          title="Stay mix"
          description="Bookings split by room type."
          action={
            mixTotal > 0 ? (
              <span className="rounded-full border border-[#0e283e]/10 bg-[#fbf9f5] px-2.5 py-1 text-[9.5px] font-semibold text-ink-muted">
                {mixTotal} {mixTotal === 1 ? 'stay' : 'stays'}
              </span>
            ) : null
          }
        >
          {mixTotal > 0 ? (
            <>
              <div className="relative mx-auto mt-1 h-[180px] w-full max-w-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<ChartTooltip />} />
                    <Pie
                      data={roomMix}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="#ffffff"
                      strokeWidth={2}
                    >
                      {roomMix.map((item) => (
                        <Cell key={item.key} fill={item.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[23px] font-bold leading-none text-ink tabular-nums">
                    {mixTotal}
                  </span>
                  <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Stays
                  </span>
                </div>
              </div>

              <div className="mt-2 space-y-1.5">
                {roomTypeLegend.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#0e283e]/6 bg-[#fbfaf8] px-2.5 py-1.5"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-[10.5px] font-semibold text-ink">
                        {item.name}
                      </span>
                    </span>
                    <span className="shrink-0 text-[10px] font-semibold text-ink-muted tabular-nums">
                      {item.value} {item.value === 1 ? 'stay' : 'stays'}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-[300px] flex-col items-center justify-center px-3 text-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-[#f1ebe0] text-[#8f7443]">
                <BedDouble className="h-7 w-7" strokeWidth={1.6} />
              </div>
              <p className="mt-3 text-[12.5px] font-semibold text-ink">
                No stays to split yet
              </p>
              <p className="mt-0.5 max-w-[230px] text-[10px] leading-snug text-ink-muted">
                Room type distribution will appear after the first booking.
              </p>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Panel
          title="Recent bookings"
          description="Latest reservations from the website."
          action={
            bookings.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate?.('bookings')}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#0e283e]/12 bg-white px-2.5 text-[10px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
              >
                View all
                <ArrowRight className="h-3 w-3 text-[#8f7443]" />
              </button>
            )
          }
        >
          {recentBookings.length === 0 ? (
            <div className="mt-3 flex flex-col items-center justify-center rounded-[16px] border border-dashed border-[#0e283e]/14 bg-[#fbfaf8] px-4 py-8 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0e283e]/8 text-[#173e5e]">
                <CalendarCheck className="h-4 w-4" />
              </span>
              <p className="mt-2 text-[12.5px] font-semibold text-ink">
                No bookings yet
              </p>
              <p className="mt-0.5 max-w-[260px] text-[10px] leading-snug text-ink-muted">
                New reservations from the website will show up here
                automatically.
              </p>
              <button
                type="button"
                onClick={() => onNavigate?.('bookings')}
                className="mt-3 inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#0e283e]/12 bg-white px-2.5 text-[10px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
              >
                Open bookings
                <ArrowRight className="h-3 w-3 text-[#8f7443]" />
              </button>
            </div>
          ) : (
            <div className="mt-2 divide-y divide-[#0e283e]/8">
              {recentBookings.map((booking, index) => {
                const name = getGuestName(booking)
                const stay = booking.stay || {}
                const roomName = stay.room?.name || 'Room'
                const state = getBookingStayState(booking, metrics.today)

                return (
                  <div
                    key={`${booking.id || 'booking'}-${index}`}
                    className="flex items-center gap-2.5 py-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#102c44] text-[10px] font-bold text-[#e8ce9c]">
                      {getInitials(name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-bold leading-tight text-ink">
                        {name}
                      </p>
                      <p className="mt-0.5 truncate text-[9.5px] text-ink-muted">
                        {roomName} · {formatDisplayDate(stay.checkIn)} –{' '}
                        {formatDisplayDate(stay.checkOut)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-[10.5px] font-bold text-forest tabular-nums">
                        {formatINR(booking?.pricing?.total)}
                      </span>
                      <StatusPill status={state} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Panel>

        <Panel
          title="Today at a glance"
          description={todayLabel}
          action={
            <span className="inline-flex items-center gap-1 rounded-full border border-[#0e283e]/10 bg-[#fbf9f5] px-2.5 py-1 text-[9.5px] font-semibold text-ink-muted">
              <Clock className="h-3 w-3 text-[#8f7443]" />
              Live
            </span>
          }
        >
          <div className="mt-3 grid gap-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0e283e]/8 bg-[#fbfaf8] px-3 py-2">
              <span className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c8861a]/14 text-[#9a6515]">
                  <CalendarCheck className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block text-[11px] font-semibold text-ink">
                    Arrivals today
                  </span>
                  <span className="block text-[9px] text-ink-muted">
                    Check-ins scheduled
                  </span>
                </span>
              </span>
              <span className="text-[18px] font-bold text-ink tabular-nums">
                {metrics.arrivalsToday}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0e283e]/8 bg-[#fbfaf8] px-3 py-2">
              <span className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2e7d5b]/12 text-[#1f6b48]">
                  <Users className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block text-[11px] font-semibold text-ink">
                    Staying now
                  </span>
                  <span className="block text-[9px] text-ink-muted">
                    Current in-house guests
                  </span>
                </span>
              </span>
              <span className="text-[18px] font-bold text-ink tabular-nums">
                {metrics.staying}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0e283e]/8 bg-[#fbfaf8] px-3 py-2">
              <span className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#173e5e]/10 text-[#173e5e]">
                  <Clock className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block text-[11px] font-semibold text-ink">
                    Departures today
                  </span>
                  <span className="block text-[9px] text-ink-muted">
                    Check-outs scheduled
                  </span>
                </span>
              </span>
              <span className="text-[18px] font-bold text-ink tabular-nums">
                {metrics.departuresToday}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#0e283e]/8 pt-3">
            <button
              type="button"
              onClick={() => onNavigate?.('rooms')}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#0e283e]/12 bg-white px-2.5 text-[10px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
            >
              Manage rooms
              <ArrowRight className="h-3 w-3 text-[#8f7443]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('guests')}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border border-[#0e283e]/12 bg-white px-2.5 text-[10px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
            >
              View guests
              <ArrowRight className="h-3 w-3 text-[#8f7443]" />
            </button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
