import { useState } from 'react'
import {
  BedDouble,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  Landmark,
  Lock,
  Mail,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
} from 'lucide-react'
import { ROOMS } from '../../data/rooms'
import {
  formatDisplayDate,
  formatGuestBreakdown,
  formatINR,
  formatLongDate,
  getNights,
  getRoomCapacity,
  todayISO,
} from '../../utils/booking'

const inputBase =
  'w-full rounded-xl border bg-white px-3 py-2 text-[13px] text-ink outline-none transition placeholder:text-ink-muted/45 focus:border-forest focus:ring-2 focus:ring-forest/10'
const inputTone = (hasError) =>
  hasError ? 'border-[#d92d20]/45' : 'border-[#0e283e]/10 hover:border-[#0e283e]/20'

function Field({ label, htmlFor, error, required, hint, className = '', children }) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.13em] text-ink-muted"
      >
        {label}
        {required && <span className="text-[#b54708]">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="mt-1 text-[10.5px] text-ink-muted">{hint}</p>
      )}
      {error && (
        <p className="mt-1 text-[11px] font-medium text-[#b42318]">{error}</p>
      )}
    </div>
  )
}

function Stepper({ value, min, max, onChange, label }) {
  const canDec = value > min
  const canInc = value < max
  const buttonClass =
    'flex h-7 w-7 items-center justify-center rounded-full border transition-all active:scale-95 sm:h-8 sm:w-8'

  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
      <button
        type="button"
        onClick={() => canDec && onChange(value - 1)}
        disabled={!canDec}
        aria-label={`Decrease ${label}`}
        className={`${buttonClass} border-[#0e283e]/15 text-forest ${
          canDec
            ? 'cursor-pointer hover:border-forest hover:bg-forest/5'
            : 'cursor-not-allowed opacity-30'
        }`}
      >
        <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />
      </button>
      <span className="w-4 text-center text-[13px] font-bold text-ink tabular-nums sm:w-5 sm:text-[14px]">
        {value}
      </span>
      <button
        type="button"
        onClick={() => canInc && onChange(value + 1)}
        disabled={!canInc}
        aria-label={`Increase ${label}`}
        className={`${buttonClass} border-[#0e283e]/15 text-forest ${
          canInc
            ? 'cursor-pointer hover:border-forest hover:bg-forest/5'
            : 'cursor-not-allowed opacity-30'
        }`}
      >
        <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.2} />
      </button>
    </div>
  )
}

function GuestCounter({ label, hint, value, min, max, onChange }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#0e283e]/8 bg-white px-2 py-2.5 text-center sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4 sm:py-3 sm:text-left">
      <div className="min-w-0">
        <p className="text-[12px] font-bold text-ink sm:text-[13px]">{label}</p>
        <p className="mt-0.5 text-[9.5px] leading-tight text-ink-muted sm:text-[10.5px]">
          {hint}
        </p>
      </div>
      <Stepper
        value={value}
        min={min}
        max={max}
        onChange={onChange}
        label={label.toLowerCase()}
      />
    </div>
  )
}

export function StayStep({
  stay,
  onDateChange,
  onGuestsChange,
  onRoomChange,
  stayError,
  roomLocked = false,
}) {
  const totalGuests = stay.guests.adults + stay.guests.children
  const nights = getNights(stay.checkIn, stay.checkOut)
  const selectedRoom = ROOMS.find((room) => room.id === stay.roomId) || null
  const lockRoom = roomLocked && selectedRoom

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest">
          <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.9} />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a8843f]">
          Your dates &amp; room
        </p>
      </div>
      <h2
        id="booking-title"
        className="mt-1.5 font-display text-[22px] font-semibold leading-tight text-ink sm:text-[26px]"
      >
        Plan your stay
      </h2>
      <p className="mt-1 text-[12px] leading-snug text-ink-muted sm:text-[12.5px]">
        {lockRoom ? (
          <>
            <span className="sm:hidden">
              Confirm your dates and guests for your selected room.
            </span>
            <span className="hidden sm:inline">
              Confirm your dates and let us know how many guests are coming.
              Your selected room is reserved for this booking.
            </span>
          </>
        ) : (
          <>
            <span className="sm:hidden">Confirm your dates, guests and room.</span>
            <span className="hidden sm:inline">
              Confirm your dates, let us know how many guests are coming, and
              pick the room that suits you best.
            </span>
          </>
        )}
      </p>

      <div className="mt-3 rounded-[16px] border border-[#0e283e]/8 bg-white p-3 shadow-[0_6px_18px_rgba(14,40,62,0.04)] sm:rounded-[18px] sm:p-3.5">
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Check-in" htmlFor="booking-checkin" required>
            <input
              id="booking-checkin"
              type="date"
              min={todayISO()}
              value={stay.checkIn}
              onChange={(event) => onDateChange('checkIn', event.target.value)}
              className={`${inputBase} ${inputTone(false)} [color-scheme:light] px-2.5 text-[12px] sm:text-[12.5px]`}
            />
          </Field>
          <Field label="Check-out" htmlFor="booking-checkout" required>
            <input
              id="booking-checkout"
              type="date"
              min={stay.checkIn || todayISO()}
              value={stay.checkOut}
              onChange={(event) => onDateChange('checkOut', event.target.value)}
              className={`${inputBase} ${inputTone(false)} [color-scheme:light] px-2.5 text-[12px] sm:text-[12.5px]`}
            />
          </Field>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#0e283e]/6 pt-2">
          <p className="text-[10.5px] text-ink-muted sm:text-[11px]">
            {nights > 0
              ? `${nights} ${nights === 1 ? 'night' : 'nights'} stay · Check-in from 2:00 PM`
              : 'Select your check-in and check-out dates'}
          </p>
          {nights > 0 && (
            <span className="hidden shrink-0 rounded-full bg-[#e8ce9c]/30 px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#7a5c1e] sm:inline-block">
              {nights} {nights === 1 ? 'Night' : 'Nights'}
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <GuestCounter
          label="Adults"
          hint="Ages 13 or above"
          value={stay.guests.adults}
          min={1}
          max={10}
          onChange={(value) =>
            onGuestsChange({ ...stay.guests, adults: value })
          }
        />
        <GuestCounter
          label="Children"
          hint="Ages 2 – 12"
          value={stay.guests.children}
          min={0}
          max={6}
          onChange={(value) =>
            onGuestsChange({ ...stay.guests, children: value })
          }
        />
      </div>

      <div className="mt-3.5">
        {lockRoom ? (
          <>
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="hidden text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ink-muted sm:block">
                  Your selected room
                </p>
                <h3 className="font-display text-[16px] font-semibold text-ink sm:text-[18px]">
                  Booking {selectedRoom.name}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2f6] px-2.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                <Users className="h-3 w-3" />
                {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3 rounded-2xl border border-forest/20 bg-[#f0f5f9] p-2 shadow-[0_6px_16px_rgba(14,40,62,0.05)] sm:p-2.5">
              <img
                src={selectedRoom.image}
                alt={selectedRoom.alt}
                className="h-[62px] w-[86px] shrink-0 rounded-xl object-cover sm:h-[68px] sm:w-[98px]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold text-ink sm:text-[15px]">
                  {selectedRoom.name}
                </p>
                <p className="mt-0.5 text-[10.5px] text-ink-muted sm:text-[11.5px]">
                  {selectedRoom.guests} · {selectedRoom.bed}
                  {selectedRoom.view ? ` · ${selectedRoom.view}` : ''}
                </p>
                <p className="mt-1.5 text-[12px] font-bold text-forest tabular-nums sm:text-[13px]">
                  {formatINR(selectedRoom.price)}
                  <span className="text-[10px] font-medium text-ink-muted">
                    {' '}
                    / night
                  </span>
                </p>
              </div>
              <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-forest/15 bg-white px-2.5 py-1 text-[10px] font-semibold text-forest sm:inline-flex">
                <Check className="h-3 w-3" strokeWidth={3} />
                Selected
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="hidden text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ink-muted sm:block">
                  Room preference
                </p>
                <h3 className="font-display text-[18px] font-semibold text-ink sm:mt-0.5 sm:text-[20px]">
                  Choose your room
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2f6] px-2.5 py-1 text-[10px] font-semibold text-ink-muted sm:text-[10.5px]">
                <Users className="h-3 w-3" />
                {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}
              </span>
            </div>

            <div
              className="no-scrollbar -mx-1 mt-2.5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-1 sm:mt-3 md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0 md:pb-0"
              role="radiogroup"
              aria-label="Room type"
            >
              {ROOMS.map((room) => {
                const selected = room.id === stay.roomId
                const roomCapacity = getRoomCapacity(room)
                const tooSmall = totalGuests > roomCapacity

                return (
                  <label
                    key={room.id}
                    className={`relative flex w-[46%] min-w-[148px] max-w-[190px] shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-2xl border transition-all md:w-auto md:max-w-none md:shrink ${
                      selected
                        ? 'border-forest bg-[#f0f5f9] shadow-[0_8px_20px_rgba(14,40,62,0.08)] ring-2 ring-forest/15'
                        : 'border-[#0e283e]/8 bg-white hover:border-[#0e283e]/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="booking-room"
                      value={room.id}
                      checked={selected}
                      onChange={() => onRoomChange(room.id)}
                      className="sr-only"
                    />
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream-soft">
                      <img
                        src={room.image}
                        alt={room.alt}
                        className="h-full w-full object-cover transition-transform duration-300"
                      />
                      <span
                        className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border shadow-sm transition ${
                          selected
                            ? 'border-forest bg-forest text-white'
                            : 'border-white/80 bg-white/90 text-transparent'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-2.5 md:p-3">
                      <p className="text-[12px] font-bold leading-snug text-ink md:text-[13px]">
                        {room.name}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold text-forest tabular-nums md:text-[12.5px]">
                        {formatINR(room.price)}
                        <span className="text-[9px] font-medium text-ink-muted">
                          {' '}
                          /night
                        </span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] text-ink-muted md:text-[10px]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-2.5 w-2.5 text-forest/70" />
                          {room.guests}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-2.5 w-2.5 text-forest/70" />
                          {room.bed}
                        </span>
                      </div>
                      {tooSmall && (
                        <p className="mt-1 text-[9px] font-semibold leading-tight text-[#b54708]">
                          Fits {roomCapacity}{' '}
                          {roomCapacity === 1 ? 'guest' : 'guests'}
                        </p>
                      )}
                    </div>
                  </label>
                )
              })}
            </div>
          </>
        )}

        {stayError && (
          <p
            role="alert"
            className="mt-2.5 rounded-xl border border-[#fda29b]/40 bg-[#fef3f2] px-3.5 py-2.5 text-[11.5px] font-medium text-[#b42318]"
          >
            {stayError}
          </p>
        )}
      </div>
    </div>
  )
}

export function GuestDetailsStep({
  mobile,
  guest,
  errors,
  onChange,
  onMobileChange,
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest">
          <Users className="h-3.5 w-3.5" strokeWidth={1.9} />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a8843f]">
          Lead guest
        </p>
      </div>
      <h2
        id="booking-title"
        className="mt-1.5 font-display text-[22px] font-semibold leading-tight text-ink sm:text-[26px]"
      >
        Who&apos;s the lead guest?
      </h2>
      <p className="mt-1 text-[12px] leading-snug text-ink-muted sm:text-[12.5px]">
        Name must match passport or photo ID used at check-in.{' '}
        <span className="text-[10.5px] text-[#b54708]">* Required</span>
      </p>

      <div className="mt-3 grid grid-cols-1 gap-x-3.5 gap-y-2.5 sm:grid-cols-2 sm:gap-y-3">
        <Field
          label="First name"
          htmlFor="guest-first-name"
          required
          error={errors.firstName}
        >
          <input
            id="guest-first-name"
            type="text"
            autoFocus
            autoComplete="given-name"
            value={guest.firstName}
            onChange={(event) => onChange('firstName', event.target.value)}
            placeholder="Arjun"
            className={`${inputBase} ${inputTone(Boolean(errors.firstName))}`}
          />
        </Field>
        <Field
          label="Last name"
          htmlFor="guest-last-name"
          required
          error={errors.lastName}
        >
          <input
            id="guest-last-name"
            type="text"
            autoComplete="family-name"
            value={guest.lastName}
            onChange={(event) => onChange('lastName', event.target.value)}
            placeholder="Nair"
            className={`${inputBase} ${inputTone(Boolean(errors.lastName))}`}
          />
        </Field>

        <Field
          label="Email"
          htmlFor="guest-email"
          required
          error={errors.email}
          className="sm:col-span-2"
        >
          <input
            id="guest-email"
            type="email"
            autoComplete="email"
            value={guest.email}
            onChange={(event) => onChange('email', event.target.value)}
            placeholder="arjun@example.com"
            className={`${inputBase} ${inputTone(Boolean(errors.email))}`}
          />
        </Field>

        <Field
          label="Country/region of residence"
          htmlFor="guest-country"
          required
          error={errors.country}
        >
          <select
            id="guest-country"
            autoComplete="country-name"
            value={guest.country}
            onChange={(event) => onChange('country', event.target.value)}
            className={`${inputBase} ${inputTone(Boolean(errors.country))}`}
          >
            {[
              'India',
              'United Arab Emirates',
              'Saudi Arabia',
              'Qatar',
              'Oman',
              'Kuwait',
              'Bahrain',
              'United States',
              'United Kingdom',
              'Canada',
              'Australia',
              'Singapore',
              'Malaysia',
              'Germany',
              'France',
              'Other',
            ].map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Mobile number"
          htmlFor="guest-mobile"
          required
          error={errors.mobile}
        >
          <div
            className={`flex items-center overflow-hidden rounded-xl border bg-white transition focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/10 ${
              errors.mobile
                ? 'border-[#d92d20]/45'
                : 'border-[#0e283e]/10 hover:border-[#0e283e]/20'
            }`}
          >
            <span className="self-stretch border-r border-[#0e283e]/8 bg-[#f4f1eb] px-3.5 py-2.5 text-[13px] font-bold text-ink">
              +91
            </span>
            <input
              id="guest-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={mobile}
              onChange={(event) => onMobileChange(event.target.value)}
              placeholder="98765 43210"
              className="min-w-0 flex-1 bg-white px-3.5 py-2.5 text-[13.5px] text-ink outline-none placeholder:text-ink-muted/45"
            />
          </div>
        </Field>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#0e283e]/8 bg-white px-3.5 py-3 text-[11.5px] leading-relaxed text-ink-muted sm:mt-5">
        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#1a4468]" />
        <p>
          Please make sure your contact information is correct. We&apos;ll use it
          to send your booking confirmation and any reminders to assist your
          booking completion.
        </p>
      </div>
    </div>
  )
}

const PAYMENT_METHODS = [
  {
    id: 'card',
    label: 'Card',
    hint: 'Visa, Mastercard, RuPay',
    Icon: CreditCard,
  },
  {
    id: 'upi',
    label: 'UPI',
    hint: 'GPay, PhonePe, Paytm',
    Icon: Smartphone,
  },
  {
    id: 'wallet',
    label: 'Digital payment',
    hint: 'Wallets',
    Icon: Wallet,
  },
  {
    id: 'netbanking',
    label: 'Online banking',
    hint: 'Net banking',
    Icon: Landmark,
  },
]

const WALLET_OPTIONS = [
  'Paytm Wallet',
  'PhonePe Wallet',
  'Amazon Pay',
  'MobiKwik',
]

const BANK_OPTIONS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
]

function formatCardNumber(value) {
  return String(value || '')
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = String(value || '')
    .replace(/\D/g, '')
    .slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function getCardBrand(number) {
  if (/^4/.test(number)) return 'Visa'
  if (/^5[1-5]/.test(number)) return 'Mastercard'
  if (/^6/.test(number)) return 'RuPay'
  if (/^3[47]/.test(number)) return 'Amex'
  return 'Card'
}

export function PaymentStep({
  method,
  onMethodChange,
  card,
  onCardChange,
  upiId,
  onUpiChange,
  wallet,
  onWalletChange,
  bank,
  onBankChange,
  errors = {},
  guestName = '',
  total = 0,
}) {
  const [showMore, setShowMore] = useState(false)
  const cardDigits = card.number.replace(/\D/g, '')
  const previewNumber =
    cardDigits.length === 16
      ? `•••• •••• •••• ${cardDigits.slice(-4)}`
      : '•••• •••• •••• ••••'
  const previewName = (card.name.trim() || guestName || 'Your Name').toUpperCase()
  const previewExpiry = card.expiry.length === 4 ? formatExpiry(card.expiry) : 'MM/YY'

  return (
    <div>
      <div className="flex items-center gap-2.5 sm:block">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest sm:h-11 sm:w-11 sm:rounded-2xl">
          <CreditCard
            className="h-[18px] w-[18px] sm:h-5 sm:w-5"
            strokeWidth={1.8}
          />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a8843f] sm:mt-4 sm:text-[10.5px]">
          Secure payment
        </p>
      </div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-2 sm:mt-1">
        <h2
          id="booking-title"
          className="font-display text-[24px] font-semibold leading-tight text-ink sm:text-[32px]"
        >
          How would you like to pay?
        </h2>
        {total > 0 && (
          <span className="rounded-full bg-[#edf3fa] px-3 py-1 text-[11.5px] font-bold text-[#1a4468] tabular-nums">
            Total {formatINR(total)}
          </span>
        )}
      </div>
      <p className="mt-1.5 max-w-[470px] text-[12.5px] leading-relaxed text-ink-muted sm:mt-2 sm:text-[13.5px]">
        Choose your preferred payment method. All transactions are secure and
        encrypted.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:grid-cols-4">
        {PAYMENT_METHODS.map(({ id, label, hint, Icon }) => {
          const active = method === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onMethodChange(id)}
              aria-pressed={active}
              className={`flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition-all active:scale-[0.98] sm:p-3 ${
                active
                  ? 'border-forest bg-[#f0f5f9] shadow-[0_6px_16px_rgba(14,40,62,0.08)] ring-1 ring-forest/15'
                  : 'border-[#0e283e]/10 bg-white hover:border-[#0e283e]/25'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                  active
                    ? 'bg-forest text-white'
                    : 'bg-[#f4f1eb] text-[#1a4468]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
              </span>
              <span>
                <span className="block text-[11.5px] font-bold leading-tight text-ink">
                  {label}
                </span>
                <span className="mt-0.5 block text-[9.5px] leading-tight text-ink-muted">
                  {hint}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={() => setShowMore((open) => !open)}
        className="mt-2.5 inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#1a4468] transition-colors hover:text-forest"
      >
        More payment methods
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            showMore || method === 'checkin' ? 'rotate-180' : ''
          }`}
        />
      </button>

      {(showMore || method === 'checkin') && (
        <button
          type="button"
          onClick={() => onMethodChange('checkin')}
          aria-pressed={method === 'checkin'}
          className={`mt-2 flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
            method === 'checkin'
              ? 'border-forest bg-[#f0f5f9] ring-1 ring-forest/15'
              : 'border-[#0e283e]/10 bg-white hover:border-[#0e283e]/25'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f4f1eb] text-[#1a4468]">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="block text-[11.5px] font-bold text-ink">
                Pay at check-in
              </span>
              <span className="block text-[9.5px] text-ink-muted">
                No card needed · Pay at the property
              </span>
            </span>
          </span>
          {method === 'checkin' && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
          )}
        </button>
      )}

      <div className="mt-3 rounded-[18px] border border-[#0e283e]/8 bg-white p-3.5 shadow-[0_6px_18px_rgba(14,40,62,0.04)] sm:p-4">
        {method === 'card' && (
          <div>
            <div className="grid gap-4 sm:grid-cols-[210px_1fr] sm:items-start">
              {/* Card preview */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#173e5e] via-[#102c44] to-[#0a1f32] p-4 text-white shadow-[0_12px_28px_rgba(10,31,50,0.22)]">
                <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#e8ce9c]/15 blur-2xl" />
                <div className="relative flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-[0.08em] text-[#e8ce9c]">
                    JoysStay
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-white/80">
                    {getCardBrand(cardDigits)}
                  </span>
                </div>
                <div className="relative mt-5 flex items-center gap-2">
                  <span className="flex h-6 w-8 items-center justify-center rounded-md bg-gradient-to-br from-[#f1d9a8] to-[#c9a35f]">
                    <span className="h-3 w-4 rounded-sm border border-[#8b6b2f]/50" />
                  </span>
                  <span className="h-4 w-4 rounded-full bg-white/20" />
                </div>
                <p className="relative mt-3 font-mono text-[15px] font-semibold tracking-[0.1em] text-white/95">
                  {previewNumber}
                </p>
                <div className="relative mt-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/45">
                      Cardholder
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] font-semibold uppercase tracking-[0.04em] text-white/90">
                      {previewName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/45">
                      Expires
                    </p>
                    <p className="mt-0.5 text-[10.5px] font-semibold text-white/90 tabular-nums">
                      {previewExpiry}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Cardholder name"
                  htmlFor="payment-card-name"
                  required
                  error={errors.cardName}
                  className="col-span-2"
                >
                  <input
                    id="payment-card-name"
                    type="text"
                    autoComplete="cc-name"
                    value={card.name}
                    onChange={(event) =>
                      onCardChange('name', event.target.value)
                    }
                    placeholder={guestName || 'Name on card'}
                    className={`${inputBase} ${inputTone(Boolean(errors.cardName))}`}
                  />
                </Field>
                <Field
                  label="Card number"
                  htmlFor="payment-card-number"
                  required
                  error={errors.cardNumber}
                  className="col-span-2"
                >
                  <input
                    id="payment-card-number"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={formatCardNumber(card.number)}
                    onChange={(event) =>
                      onCardChange('number', event.target.value)
                    }
                    placeholder="1234 5678 9012 3456"
                    className={`${inputBase} ${inputTone(Boolean(errors.cardNumber))} tabular-nums`}
                  />
                </Field>
                <Field
                  label="MM/YY"
                  htmlFor="payment-card-expiry"
                  required
                  error={errors.cardExpiry}
                >
                  <input
                    id="payment-card-expiry"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    maxLength={5}
                    value={formatExpiry(card.expiry)}
                    onChange={(event) =>
                      onCardChange('expiry', event.target.value)
                    }
                    placeholder="MM/YY"
                    className={`${inputBase} ${inputTone(Boolean(errors.cardExpiry))} tabular-nums`}
                  />
                </Field>
                <Field
                  label="CVC/CVV"
                  htmlFor="payment-card-cvc"
                  required
                  error={errors.cardCvc}
                >
                  <input
                    id="payment-card-cvc"
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    value={card.cvc}
                    onChange={(event) =>
                      onCardChange('cvc', event.target.value)
                    }
                    placeholder="123"
                    className={`${inputBase} ${inputTone(Boolean(errors.cardCvc))} tabular-nums`}
                  />
                </Field>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[10.5px] font-medium text-ink-muted">
              <Lock className="h-3.5 w-3.5 shrink-0 text-forest" />
              All card information is fully encrypted and secured
            </p>
          </div>
        )}

        {method === 'upi' && (
          <div>
            <Field
              label="UPI ID"
              htmlFor="payment-upi"
              required
              error={errors.upiId}
              hint="Example: yourname@okhdfcbank"
            >
              <input
                id="payment-upi"
                type="text"
                autoComplete="off"
                value={upiId}
                onChange={(event) => onUpiChange(event.target.value)}
                placeholder="yourname@upi"
                className={`${inputBase} ${inputTone(Boolean(errors.upiId))}`}
              />
            </Field>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                <span
                  key={app}
                  className="rounded-full border border-[#0e283e]/10 bg-[#faf8f4] px-2.5 py-1 text-[10px] font-semibold text-ink-muted"
                >
                  {app}
                </span>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[10.5px] font-medium text-ink-muted">
              <Lock className="h-3.5 w-3.5 shrink-0 text-forest" />
              You&apos;ll receive a payment request in your UPI app. All
              information is encrypted and secured.
            </p>
          </div>
        )}

        {method === 'wallet' && (
          <div>
            <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.13em] text-ink-muted">
              Choose a wallet
            </p>
            <div className="grid grid-cols-2 gap-2">
              {WALLET_OPTIONS.map((option) => {
                const active = wallet === option
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onWalletChange(option)}
                    aria-pressed={active}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-[12px] font-semibold transition-all ${
                      active
                        ? 'border-forest bg-[#f0f5f9] text-ink ring-1 ring-forest/15'
                        : 'border-[#0e283e]/10 bg-white text-ink-muted hover:border-[#0e283e]/25'
                    }`}
                  >
                    {option}
                    {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />}
                  </button>
                )
              })}
            </div>
            {errors.wallet && (
              <p className="mt-2 text-[11px] font-medium text-[#b42318]">
                {errors.wallet}
              </p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-[10.5px] font-medium text-ink-muted">
              <Lock className="h-3.5 w-3.5 shrink-0 text-forest" />
              Your wallet payment is encrypted and secured
            </p>
          </div>
        )}

        {method === 'netbanking' && (
          <div>
            <Field
              label="Select your bank"
              htmlFor="payment-bank"
              required
              error={errors.bank}
            >
              <select
                id="payment-bank"
                value={bank}
                onChange={(event) => onBankChange(event.target.value)}
                className={`${inputBase} ${inputTone(Boolean(errors.bank))}`}
              >
                <option value="">Choose a bank</option>
                {BANK_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <p className="mt-3 flex items-center gap-1.5 text-[10.5px] font-medium text-ink-muted">
              <Lock className="h-3.5 w-3.5 shrink-0 text-forest" />
              You&apos;ll be redirected to your bank&apos;s secure page to
              complete payment
            </p>
          </div>
        )}

        {method === 'checkin' && (
          <div className="flex items-start gap-2.5 rounded-xl bg-[#f7f3ec] p-3 text-[11.5px] leading-relaxed text-ink-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#a8843f]" />
            <p>
              <span className="block text-[12px] font-bold text-ink">
                Pay at check-in
              </span>
              No payment is needed now. You&apos;ll pay the full amount at the
              property when you arrive.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function ReviewCard({ title, onEdit, children }) {
  return (
    <section className="rounded-[20px] border border-[#0e283e]/8 bg-white p-4 shadow-[0_6px_18px_rgba(14,40,62,0.04)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[13px] font-bold text-ink">{title}</h3>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-semibold text-[#1a4468] transition hover:text-forest"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </button>
        )}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
        {label}
      </p>
      <p className="mt-0.5 text-[12.5px] font-semibold text-ink">{value}</p>
    </div>
  )
}

export function ReviewStep({
  stay,
  room,
  guest,
  mobile,
  nights,
  payment,
  consent,
  onConsentChange,
  consentError,
  onEditStep,
}) {
  const payAtCheckIn = payment === 'Pay at check-in'

  return (
    <div>
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest">
        <CheckCircle2 className="h-5 w-5" strokeWidth={1.8} />
      </div>
      <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#a8843f]">
        Final check
      </p>
      <h2
        id="booking-title"
        className="mt-1 font-display text-[28px] font-semibold leading-tight text-ink sm:text-[32px]"
      >
        Review &amp; confirm
      </h2>
      <p className="mt-2 max-w-[470px] text-[13.5px] leading-relaxed text-ink-muted">
        Almost done! Please check your stay, guest and payment details before
        confirming your booking.
      </p>

      <div className="mt-5 space-y-3">
        <ReviewCard title="Stay & room" onEdit={() => onEditStep(2)}>
          <div className="flex items-center gap-3">
            <img
              src={room.image}
              alt={room.alt}
              className="h-14 w-20 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-ink">{room.name}</p>
              <p className="mt-0.5 text-[10.5px] text-ink-muted">
                {room.bed}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-forest">
                {formatINR(room.price)} / night
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#0e283e]/6 pt-3.5 sm:grid-cols-4">
            <InfoItem label="Check-in" value={formatDisplayDate(stay.checkIn)} />
            <InfoItem label="Check-out" value={formatDisplayDate(stay.checkOut)} />
            <InfoItem
              label="Nights"
              value={`${nights} ${nights === 1 ? 'night' : 'nights'}`}
            />
            <InfoItem
              label="Guests"
              value={formatGuestBreakdown(stay.guests)}
            />
          </div>
        </ReviewCard>

        <ReviewCard title="Lead guest" onEdit={() => onEditStep(1)}>
          <p className="text-[13px] font-bold text-ink">
            {guest.firstName} {guest.lastName}
          </p>
          <p className="mt-1 text-[11.5px] text-ink-muted">
            +91 {mobile} · {guest.email}
          </p>
          <p className="mt-1 text-[11.5px] text-ink-muted">
            Country/region: {guest.country}
          </p>
        </ReviewCard>

        <ReviewCard title="Payment method" onEdit={() => onEditStep(3)}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3fa] text-[#1a4468]">
                {payAtCheckIn ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
              </span>
              <div>
                <p className="text-[12.5px] font-bold text-ink">
                  {payment || 'Pay at check-in'}
                </p>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  {payAtCheckIn
                    ? 'Pay at the property · No card needed'
                    : 'Secured and encrypted payment'}
                </p>
              </div>
            </div>
            <Lock className="h-3.5 w-3.5 shrink-0 text-forest/70" />
          </div>
        </ReviewCard>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#0e283e]/8 bg-white p-4 transition hover:border-[#0e283e]/16">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => onConsentChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#0e283e]"
        />
        <span className="text-[11.5px] leading-relaxed text-ink-muted">
          I agree to JoysStay&apos;s{' '}
          <span className="font-semibold text-ink">Terms &amp; Conditions</span>{' '}
          and cancellation policy.{' '}
          {payAtCheckIn
            ? 'I understand that no payment is taken online and the full amount is payable at check-in.'
            : 'I authorise JoysStay to process the payment shown using my selected payment method.'}
        </span>
      </label>
      {consentError && (
        <p role="alert" className="mt-2 text-[11px] font-medium text-[#b42318]">
          {consentError}
        </p>
      )}
    </div>
  )
}

export function SuccessStep({ booking, onClose, onDownload }) {
  const { id, guest, stay, pricing, mobile, payment } = booking
  const room = stay.room
  const payAtCheckIn = payment === 'Pay at check-in'

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e8ce9c]/35 text-forest ring-8 ring-[#e8ce9c]/15">
          <Check className="h-8 w-8" strokeWidth={2.4} />
        </div>
        <p className="mt-5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#a8843f]">
          Booking Confirmed
        </p>
        <h2
          id="booking-title"
          className="mt-1 font-display text-[27px] font-semibold leading-tight text-ink sm:text-[32px]"
        >
          We can&apos;t wait to host you, {guest.firstName}!
        </h2>
        <p className="mt-2 max-w-[450px] text-[13px] leading-relaxed text-ink-muted">
          Your stay at JoysStay is reserved. Keep your confirmation ID handy and
          present it at check-in.
        </p>
      </div>

      <div className="mt-5 overflow-hidden rounded-[22px] border border-[#0e283e]/8 bg-white shadow-[0_10px_28px_rgba(14,40,62,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0e283e]/8 bg-[#f4f8f6] px-4 py-3 sm:px-5">
          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">
              Confirmation ID
            </p>
            <p className="mt-0.5 font-mono text-[14px] font-bold tracking-[0.06em] text-ink">
              {id}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e4f3e8] px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#177245]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirmed
          </span>
        </div>

        <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5">
          <div className="flex items-center gap-3 sm:col-span-2">
            <img
              src={room.image}
              alt={room.alt}
              className="h-14 w-20 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-ink">{room.name}</p>
              <p className="mt-0.5 text-[10.5px] text-ink-muted">
                {room.bed}
              </p>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Check-in
            </p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-ink">
              {formatLongDate(stay.checkIn)}
            </p>
            <p className="mt-0.5 text-[10px] text-ink-muted">From 2:00 PM</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Check-out
            </p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-ink">
              {formatLongDate(stay.checkOut)}
            </p>
            <p className="mt-0.5 text-[10px] text-ink-muted">Until 11:00 AM</p>
          </div>
          <InfoItem
            label="Guests"
            value={formatGuestBreakdown(stay.guests)}
          />
          <InfoItem label="Guest" value={`${guest.firstName} ${guest.lastName}`} />
          <InfoItem label="Mobile" value={`+91 ${mobile}`} />
          <InfoItem label="Email" value={guest.email} />
          <InfoItem label="Payment" value={payment || 'Pay at check-in'} />

          <div className="border-t border-[#0e283e]/8 pt-4 sm:col-span-2">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {payAtCheckIn ? 'Total payable at check-in' : 'Total paid'}
                </p>
                <p className="mt-0.5 text-[10.5px] text-ink-muted">
                  Includes 12% GST · {stay.nights}{' '}
                  {stay.nights === 1 ? 'night' : 'nights'}
                </p>
              </div>
              <p className="font-display text-[24px] font-semibold text-forest tabular-nums">
                {formatINR(pricing.total)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-[10.5px] leading-relaxed text-ink-muted">
        For any assistance with this booking, call us at +91 98765 43210.
      </p>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-forest/55 bg-white px-5 py-2.5 text-[13px] font-semibold text-ink transition-all duration-200 hover:border-forest hover:bg-forest hover:text-white active:scale-[0.98]"
        >
          <Download className="h-4 w-4" />
          Download Confirmation
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-6 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(14,40,62,0.2)] transition-all duration-200 hover:bg-forest-deep active:scale-[0.98]"
        >
          <Check className="h-4 w-4" />
          Done
        </button>
      </div>
    </div>
  )
}
