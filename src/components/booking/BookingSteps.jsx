import { useRef } from 'react'
import {
  BedDouble,
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  Minus,
  Pencil,
  Plus,
  Smartphone,
  Users,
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
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-[13.5px] text-ink outline-none transition placeholder:text-ink-muted/45 focus:border-forest focus:ring-2 focus:ring-forest/10'
const inputBaseCompact =
  'w-full rounded-xl border bg-white px-2.5 py-2.5 text-[12.5px] text-ink outline-none transition placeholder:text-ink-muted/45 focus:border-forest focus:ring-2 focus:ring-forest/10 sm:px-3.5 sm:text-[13.5px]'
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

function OtpInput({ value, onChange, disabled = false }) {
  const refs = useRef([])

  const focusIndex = (index) => {
    refs.current[index]?.focus()
  }

  const handleChange = (index, raw) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    const next = value.map((item, i) => (i === index ? digit : item))
    onChange(next)
    if (digit && index < 5) focusIndex(index + 1)
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !value[index] && index > 0) {
      event.preventDefault()
      focusIndex(index - 1)
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusIndex(index - 1)
    }
    if (event.key === 'ArrowRight' && index < 5) {
      event.preventDefault()
      focusIndex(index + 1)
    }
  }

  const handlePaste = (event) => {
    const digits = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6)
    if (!digits) return
    event.preventDefault()
    const next = Array.from({ length: 6 }, (_, i) => digits[i] || '')
    onChange(next)
    focusIndex(Math.min(digits.length, 5))
  }

  return (
    <div className="mt-2 flex gap-2 sm:gap-2.5">
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el
          }}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          type="text"
          inputMode="numeric"
          maxLength={1}
          autoFocus={index === 0}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          disabled={disabled}
          aria-label={`OTP digit ${index + 1}`}
          className="h-12 w-10 rounded-xl border border-[#0e283e]/12 bg-white text-center text-[18px] font-bold text-ink outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/10 disabled:opacity-60 sm:h-[48px] sm:w-[48px]"
        />
      ))}
    </div>
  )
}

export function MobileStep({
  mobile,
  onMobileChange,
  mobileError,
  otpSent,
  otp,
  onOtpChange,
  otpError,
  generatedOtp,
  resendIn,
  onResend,
  onChangeNumber,
  mobileVerified,
  onUseDemoOtp,
}) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest sm:h-10 sm:w-10 sm:rounded-2xl">
          <Smartphone
            className="h-[18px] w-[18px] sm:h-5 sm:w-5"
            strokeWidth={1.8}
          />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a8843f] sm:text-[10.5px]">
          Secure verification
        </p>
      </div>
      <h2
        id="booking-title"
        className="mt-2 font-display text-[24px] font-semibold leading-tight text-ink sm:mt-1.5 sm:text-[28px]"
      >
        Verify your mobile number
      </h2>
      <p className="mt-1.5 max-w-[470px] text-[12.5px] leading-relaxed text-ink-muted sm:text-[13.5px]">
        We&apos;ll send a one-time password to confirm your booking and keep you
        updated about your stay.
      </p>

      {mobileVerified ? (
        <div className="mt-5 rounded-2xl border border-[#2e7d5b]/20 bg-[#eef7f1] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2e7d5b] text-white">
              <Check className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-[#175236]">
                Mobile number verified
              </p>
              <p className="mt-0.5 text-[12.5px] font-medium text-[#2e7d5b]">
                +91 {mobile}
              </p>
            </div>
            <button
              type="button"
              onClick={onChangeNumber}
              className="shrink-0 cursor-pointer text-[11.5px] font-semibold text-[#1a4468] underline underline-offset-2 hover:text-forest"
            >
              Change
            </button>
          </div>
          <p className="mt-3 border-t border-[#2e7d5b]/15 pt-3 text-[11.5px] leading-relaxed text-[#3f6b54]">
            You&apos;re verified. Continue to choose your stay and add guest
            details.
          </p>
        </div>
      ) : !otpSent ? (
        <div className="mt-5">
          <Field
            label="Mobile number"
            htmlFor="booking-mobile"
            required
            error={mobileError}
            hint="We only use your number for booking updates and stay assistance."
          >
            <div
              className={`mt-0 flex items-center overflow-hidden rounded-xl border bg-white transition focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/10 ${
                mobileError ? 'border-[#d92d20]/45' : 'border-[#0e283e]/10'
              }`}
            >
              <span className="self-stretch border-r border-[#0e283e]/8 bg-[#f4f1eb] px-4 py-2.5 text-[13.5px] font-bold text-ink">
                +91
              </span>
              <input
                id="booking-mobile"
                type="tel"
                inputMode="numeric"
                autoFocus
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
      ) : (
        <div className="mt-5 space-y-3 sm:mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0e283e]/8 bg-white px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest/8 text-forest">
                <Smartphone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                  OTP sent to
                </p>
                <p className="text-[13px] font-bold text-ink">+91 {mobile}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onChangeNumber}
              className="cursor-pointer text-[11.5px] font-semibold text-[#1a4468] underline underline-offset-2 hover:text-forest"
            >
              Change number
            </button>
          </div>

          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-ink-muted">
              Enter 6-digit OTP
            </p>
            <OtpInput value={otp} onChange={onOtpChange} />
            {otpError && (
              <p className="mt-2 text-[11px] font-medium text-[#b42318]">
                {otpError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
            <p className="text-ink-muted">Didn&apos;t receive the code?</p>
            <button
              type="button"
              onClick={onResend}
              disabled={resendIn > 0}
              className={`font-semibold transition ${
                resendIn > 0
                  ? 'cursor-default text-ink-muted/60'
                  : 'cursor-pointer text-[#1a4468] underline underline-offset-2 hover:text-forest'
              }`}
            >
              {resendIn > 0
                ? `Resend in 0:${String(resendIn).padStart(2, '0')}`
                : 'Resend OTP'}
            </button>
          </div>

          <div className="rounded-2xl border border-[#c9a35f]/35 bg-[#fbf5e8] px-4 py-2.5 text-[11.5px] leading-relaxed text-[#6b5526]">
            <span className="font-semibold">Demo mode:</span> use the OTP{' '}
            <button
              type="button"
              onClick={onUseDemoOtp}
              aria-label="Fill demo OTP"
              className="inline-flex cursor-pointer items-center rounded-md bg-white/75 px-2 py-0.5 font-mono text-[13px] font-bold tracking-[0.18em] text-ink ring-1 ring-[#c9a35f]/30 transition hover:bg-white"
            >
              {generatedOtp || '------'}
            </button>{' '}
            for this demo. Click the code to fill it.
          </div>
        </div>
      )}
    </div>
  )
}

export function StayStep({
  stay,
  onDateChange,
  onGuestsChange,
  onRoomChange,
  stayError,
}) {
  const totalGuests = stay.guests.adults + stay.guests.children
  const nights = getNights(stay.checkIn, stay.checkOut)

  return (
    <div>
      <div className="flex items-center gap-2.5 sm:block">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest sm:h-11 sm:w-11 sm:rounded-2xl">
          <CalendarDays
            className="h-[18px] w-[18px] sm:h-5 sm:w-5"
            strokeWidth={1.8}
          />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a8843f] sm:mt-4 sm:text-[10.5px]">
          Your dates &amp; room
        </p>
      </div>
      <h2
        id="booking-title"
        className="mt-2 font-display text-[24px] font-semibold leading-tight text-ink sm:mt-1 sm:text-[32px]"
      >
        Plan your stay
      </h2>
      <p className="mt-1.5 max-w-[470px] text-[12.5px] leading-relaxed text-ink-muted sm:mt-2 sm:text-[13.5px]">
        <span className="sm:hidden">Confirm your dates, guests and room.</span>
        <span className="hidden sm:inline">
          Confirm your dates, let us know how many guests are coming, and pick
          the room that suits you best.
        </span>
      </p>

      <div className="mt-4 rounded-[18px] border border-[#0e283e]/8 bg-white p-3 shadow-[0_6px_18px_rgba(14,40,62,0.04)] sm:mt-5 sm:rounded-[20px] sm:p-5">
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <Field label="Check-in" htmlFor="booking-checkin" required>
            <input
              id="booking-checkin"
              type="date"
              min={todayISO()}
              value={stay.checkIn}
              onChange={(event) => onDateChange('checkIn', event.target.value)}
              className={`${inputBase} ${inputTone(false)} [color-scheme:light] px-2 text-[12px] sm:px-3.5 sm:text-[13.5px]`}
            />
          </Field>
          <Field label="Check-out" htmlFor="booking-checkout" required>
            <input
              id="booking-checkout"
              type="date"
              min={stay.checkIn || todayISO()}
              value={stay.checkOut}
              onChange={(event) => onDateChange('checkOut', event.target.value)}
              className={`${inputBase} ${inputTone(false)} [color-scheme:light] px-2 text-[12px] sm:px-3.5 sm:text-[13.5px]`}
            />
          </Field>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#0e283e]/6 pt-2.5 sm:mt-3 sm:pt-3">
          <p className="text-[10.5px] text-ink-muted sm:text-[11.5px]">
            {nights > 0
              ? `${nights} ${nights === 1 ? 'night' : 'nights'} stay · Check-in from 2:00 PM`
              : 'Select your check-in and check-out dates'}
          </p>
          {nights > 0 && (
            <span className="hidden shrink-0 rounded-full bg-[#e8ce9c]/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#7a5c1e] sm:inline-block">
              {nights} {nights === 1 ? 'Night' : 'Nights'}
            </span>
          )}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3">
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

      <div className="mt-4 sm:mt-6">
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

export function GuestDetailsStep({ mobile, guest, errors, onChange }) {
  return (
    <div>
      <div className="flex items-center gap-2.5 sm:block">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e8ce9c]/45 bg-[#e8ce9c]/20 text-forest sm:h-11 sm:w-11 sm:rounded-2xl">
          <Users
            className="h-[18px] w-[18px] sm:h-5 sm:w-5"
            strokeWidth={1.8}
          />
        </span>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a8843f] sm:mt-4 sm:text-[10.5px]">
          Guest information
        </p>
      </div>
      <h2
        id="booking-title"
        className="mt-2 font-display text-[24px] font-semibold leading-tight text-ink sm:mt-1 sm:text-[32px]"
      >
        Guest details
      </h2>
      <p className="mt-1.5 max-w-[470px] text-[12.5px] leading-relaxed text-ink-muted sm:mt-2 sm:text-[13.5px]">
        <span className="sm:hidden">Who&apos;s checking in?</span>
        <span className="hidden sm:inline">
          Tell us who&apos;s checking in so we can prepare your room and keep
          your booking ready.
        </span>
      </p>

      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#0e283e]/8 bg-white px-3 py-2.5 sm:mt-5 sm:px-4 sm:py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest/8 text-forest sm:h-8 sm:w-8">
          <Smartphone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-ink sm:text-[12.5px]">
            +91 {mobile}
          </p>
          <p className="text-[9.5px] text-ink-muted sm:text-[10.5px]">
            Mobile number verified
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eaf5ee] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#177245]">
          <CheckCircle2 className="h-3 w-3" />
          Verified
        </span>
      </div>

      <div className="mt-4 grid grid-cols-6 gap-x-2.5 gap-y-3 sm:mt-5 sm:grid-cols-4 sm:gap-x-4 sm:gap-y-4">
        <Field
          label="First name"
          htmlFor="guest-first-name"
          required
          error={errors.firstName}
          className="col-span-3 sm:col-span-2"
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
          className="col-span-3 sm:col-span-2"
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
          label="Email address"
          htmlFor="guest-email"
          required
          error={errors.email}
          className="col-span-6 sm:col-span-4"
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
          label="Address"
          htmlFor="guest-address"
          required
          error={errors.address}
          className="col-span-6 sm:col-span-4"
        >
          <input
            id="guest-address"
            type="text"
            autoComplete="street-address"
            value={guest.address}
            onChange={(event) => onChange('address', event.target.value)}
            placeholder="House / apartment, street, area"
            className={`${inputBase} ${inputTone(Boolean(errors.address))}`}
          />
        </Field>

        <Field
          label="City"
          htmlFor="guest-city"
          required
          error={errors.city}
          className="col-span-6 sm:col-span-2"
        >
          <input
            id="guest-city"
            type="text"
            autoComplete="address-level2"
            value={guest.city}
            onChange={(event) => onChange('city', event.target.value)}
            placeholder="Thrissur"
            className={`${inputBase} ${inputTone(Boolean(errors.city))}`}
          />
        </Field>
        <Field
          label="State"
          htmlFor="guest-state"
          required
          error={errors.state}
          className="col-span-2 sm:col-span-2"
        >
          <input
            id="guest-state"
            type="text"
            autoComplete="address-level1"
            value={guest.state}
            onChange={(event) => onChange('state', event.target.value)}
            placeholder="Kerala"
            className={`${inputBaseCompact} ${inputTone(Boolean(errors.state))}`}
          />
        </Field>

        <Field
          label="PIN code"
          htmlFor="guest-pincode"
          required
          error={errors.pincode}
          className="col-span-2 sm:col-span-2"
        >
          <input
            id="guest-pincode"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={guest.pincode}
            onChange={(event) => onChange('pincode', event.target.value)}
            placeholder="680001"
            className={`${inputBaseCompact} ${inputTone(Boolean(errors.pincode))}`}
          />
        </Field>
        <Field
          label="Country"
          htmlFor="guest-country"
          required
          error={errors.country}
          className="col-span-2 sm:col-span-2"
        >
          <input
            id="guest-country"
            type="text"
            autoComplete="country-name"
            value={guest.country}
            onChange={(event) => onChange('country', event.target.value)}
            placeholder="India"
            className={`${inputBaseCompact} ${inputTone(Boolean(errors.country))}`}
          />
        </Field>

        <Field
          label="Estimated arrival time"
          htmlFor="guest-arrival"
          className="col-span-6 sm:col-span-4"
        >
          <select
            id="guest-arrival"
            value={guest.arrivalTime}
            onChange={(event) => onChange('arrivalTime', event.target.value)}
            className={`${inputBase} ${inputTone(false)}`}
          >
            <option value="">Select an arrival window (optional)</option>
            <option value="Before 6:00 PM">Before 6:00 PM</option>
            <option value="6:00 PM – 9:00 PM">6:00 PM – 9:00 PM</option>
            <option value="After 9:00 PM">After 9:00 PM</option>
          </select>
        </Field>

        <Field
          label="Special requests"
          htmlFor="guest-requests"
          hint="Optional — we'll do our best to accommodate your request."
          className="col-span-6 sm:col-span-4"
        >
          <textarea
            id="guest-requests"
            rows={2}
            value={guest.requests}
            onChange={(event) => onChange('requests', event.target.value)}
            placeholder="Early check-in, ground-floor room, extra bed..."
            className={`${inputBase} ${inputTone(false)} resize-none`}
          />
        </Field>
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
  consent,
  onConsentChange,
  consentError,
  onEditStep,
}) {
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
        Almost done! Please check your stay and guest details before confirming
        your booking.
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

        <ReviewCard title="Guest details" onEdit={() => onEditStep(3)}>
          <p className="text-[13px] font-bold text-ink">
            {guest.firstName} {guest.lastName}
          </p>
          <p className="mt-1 text-[11.5px] text-ink-muted">
            +91 {mobile} · {guest.email}
          </p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
            {guest.address}, {guest.city}, {guest.state} {guest.pincode},{' '}
            {guest.country}
          </p>
          {guest.arrivalTime && (
            <p className="mt-2 text-[11.5px] text-ink-muted">
              <span className="font-semibold text-ink">Arrival:</span>{' '}
              {guest.arrivalTime}
            </p>
          )}
          {guest.requests && (
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
              <span className="font-semibold text-ink">Special requests:</span>{' '}
              {guest.requests}
            </p>
          )}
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
          and cancellation policy. I understand that no payment is taken online
          and the full amount is payable at check-in.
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
  const { id, guest, stay, pricing, mobile } = booking
  const room = stay.room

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

          <div className="border-t border-[#0e283e]/8 pt-4 sm:col-span-2">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Total payable at check-in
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
