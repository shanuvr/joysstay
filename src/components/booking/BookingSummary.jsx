import {
  BedDouble,
  CalendarDays,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  formatDisplayDate,
  formatGuestBreakdown,
  formatINR,
} from '../../utils/booking'

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className="text-[11px] text-white/55">{label}</span>
      <span className="text-right text-[11.5px] font-semibold text-white/92">
        {value}
      </span>
    </div>
  )
}

export function BookingSummary({ room, stay, nights, pricing }) {
  const guestLabel = formatGuestBreakdown(stay.guests)
  const hasDates = Boolean(stay.checkIn && stay.checkOut && nights > 0)

  return (
    <aside className="hidden w-[295px] shrink-0 flex-col justify-between overflow-y-auto bg-gradient-to-br from-[#173e5e] via-[#102c44] to-[#0a1f32] p-5 text-white lg:flex lg:max-h-[calc(100vh-32px)] xl:w-[305px]">
      <div>
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#e2c693]">
          Your Stay
        </p>
        <h2 className="mt-0.5 font-display text-[21px] font-medium leading-tight">
          Booking Summary
        </h2>

        {room ? (
          <div className="mt-3.5 flex items-center gap-2.5 rounded-[16px] border border-white/10 bg-white/[0.06] p-2">
            <img
              src={room.image}
              alt={room.alt}
              className="h-[58px] w-[76px] shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#e8ce9c]">
                Selected Room
              </p>
              <p className="mt-0.5 truncate text-[14px] font-bold leading-tight">
                {room.name}
              </p>
              <p className="mt-0.5 text-[10.5px] text-white/65">
                {room.guests} · {room.bed}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex h-[88px] flex-col items-center justify-center rounded-[18px] border border-dashed border-white/20 bg-white/[0.04] text-center">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-[#e8ce9c]/80">
              <BedDouble className="h-4 w-4" />
            </span>
            <p className="mt-2 text-[11.5px] font-semibold text-white/80">
              No room selected yet
            </p>
            <p className="mt-0.5 text-[10px] text-white/50">
              Pick a room to see your stay summary
            </p>
          </div>
        )}

        <div className="mt-3 divide-y divide-white/8 rounded-[16px] border border-white/10 bg-white/[0.04] px-3.5">
          <div className="py-2.5">
            {hasDates ? (
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/45">
                    Check-in
                  </p>
                  <p className="mt-0.5 truncate text-[12px] font-semibold">
                    {formatDisplayDate(stay.checkIn)}
                  </p>
                </div>
                <span className="h-px w-6 bg-white/20" />
                <div className="min-w-0 flex-1">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/45">
                    Check-out
                  </p>
                  <p className="mt-0.5 truncate text-[12px] font-semibold">
                    {formatDisplayDate(stay.checkOut)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-[11.5px] text-white/65">
                <CalendarDays className="h-4 w-4 text-[#e8ce9c]" />
                Select dates to see your total
              </div>
            )}
            {hasDates && (
              <p className="mt-1 text-[10px] font-medium text-[#e8ce9c]">
                {nights} {nights === 1 ? 'night' : 'nights'} stay
              </p>
            )}
          </div>
          <DetailRow label="Guests" value={guestLabel} />
        </div>

        <div className="mt-3 rounded-[16px] border border-white/10 bg-white/[0.06] p-3.5">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/45">
            Price Breakdown
          </p>
          {room && hasDates ? (
            <div className="mt-2 space-y-2">
              <div className="flex items-start justify-between gap-3 text-[11px]">
                <span className="text-white/68">
                  {formatINR(room.price)} × {nights}{' '}
                  {nights === 1 ? 'night' : 'nights'}
                </span>
                <span className="shrink-0 font-semibold text-white/92">
                  {formatINR(pricing.roomTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-white/68">Taxes &amp; fees (12% GST)</span>
                <span className="font-semibold text-white/92">
                  {formatINR(pricing.taxes)}
                </span>
              </div>
              <div className="mt-0.5 flex items-end justify-between border-t border-white/10 pt-2.5">
                <span className="text-[11.5px] font-semibold text-white/75">
                  Total
                </span>
                <div className="text-right">
                  <span className="font-display text-[20px] font-semibold leading-none text-[#e8ce9c]">
                    {formatINR(pricing.total)}
                  </span>
                  <p className="mt-0.5 text-[9px] text-white/50">
                    incl. taxes
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/55">
              {room
                ? 'Choose your check-in and check-out dates to calculate the total.'
                : 'Choose a room and your dates to see the price breakdown.'}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-white/10 pt-3">
        {[
          [ShieldCheck, 'Secure payment'],
          [CreditCard, 'Cards, UPI & net banking'],
          [Sparkles, 'Instant confirmation'],
        ].map(([Icon, label]) => (
          <div
            key={label}
            className="flex items-center gap-1.5 text-[9.5px] font-medium text-white/62"
          >
            <Icon className="h-3 w-3 shrink-0 text-[#e8ce9c]" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}

export function MobileStaySummary({ room, stay, nights, pricing }) {
  if (!room) return null
  const hasDates = Boolean(stay.checkIn && stay.checkOut && nights > 0)

  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#0e283e]/8 bg-white/85 p-2.5 shadow-sm sm:mt-4 lg:hidden">
      <img
        src={room.image}
        alt={room.alt}
        className="h-12 w-16 shrink-0 rounded-xl object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12.5px] font-bold text-ink">
          {room.name}
        </p>
        <p className="mt-0.5 truncate text-[10.5px] text-ink-muted">
          {hasDates
            ? `${formatDisplayDate(stay.checkIn)} – ${formatDisplayDate(stay.checkOut)} · ${nights} ${nights === 1 ? 'night' : 'nights'}`
            : 'Select dates to continue'}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-muted">
          <Users className="h-3 w-3" />
          {formatGuestBreakdown(stay.guests)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[12.5px] font-bold text-forest tabular-nums">
          {hasDates ? formatINR(pricing.total) : '—'}
        </p>
        <p className="text-[9px] text-ink-muted">incl. taxes</p>
      </div>
    </div>
  )
}
