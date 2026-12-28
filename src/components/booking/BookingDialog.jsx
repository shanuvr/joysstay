import { Fragment, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Check, ShieldCheck, X } from 'lucide-react'
import { ROOMS } from '../../data/rooms'
import {
  computePricing,
  formatGuestBreakdown,
  formatINR,
  formatLongDate,
  generateBookingId,
  getNights,
  getRoomCapacity,
  isValidEmail,
  isValidMobile,
  isValidPincode,
  todayISO,
} from '../../utils/booking'
import { BookingSummary, MobileStaySummary } from './BookingSummary'
import {
  GuestDetailsStep,
  MobileStep,
  ReviewStep,
  StayStep,
  SuccessStep,
} from './BookingSteps'

const STEPS = [
  { id: 1, label: 'Mobile' },
  { id: 2, label: 'Stay & Room' },
  { id: 3, label: 'Guest Details' },
  { id: 4, label: 'Review' },
]

const GUEST_FIELD_IDS = {
  firstName: 'guest-first-name',
  lastName: 'guest-last-name',
  email: 'guest-email',
  address: 'guest-address',
  city: 'guest-city',
  state: 'guest-state',
  pincode: 'guest-pincode',
  country: 'guest-country',
}

function createEmptyOtp() {
  return Array(6).fill('')
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export default function BookingDialog({ initial, onClose }) {
  const [step, setStep] = useState(1)
  const [confirmed, setConfirmed] = useState(null)
  const overlayRef = useRef(null)
  const scrollRef = useRef(null)

  const [mobile, setMobile] = useState('')
  const [mobileError, setMobileError] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpDigits, setOtpDigits] = useState(createEmptyOtp)
  const [otpError, setOtpError] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const [mobileVerified, setMobileVerified] = useState(false)

  const [stay, setStay] = useState(() => {
    const initialGuests = initial?.guests || {}
    const requestedRoomId =
      initial?.roomId && ROOMS.some((room) => room.id === initial.roomId)
        ? initial.roomId
        : ''

    return {
      checkIn: initial?.checkIn || '',
      checkOut: initial?.checkOut || '',
      guests: {
        adults: Math.min(
          10,
          Math.max(1, Number(initialGuests.adults) || 2),
        ),
        children: Math.min(
          6,
          Math.max(0, Number(initialGuests.children) || 0),
        ),
      },
      roomId: requestedRoomId,
    }
  })
  const [stayError, setStayError] = useState('')

  const [guest, setGuest] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    arrivalTime: '',
    requests: '',
  })
  const [detailsErrors, setDetailsErrors] = useState({})
  const [consent, setConsent] = useState(false)
  const [consentError, setConsentError] = useState('')

  const selectedRoom =
    ROOMS.find((room) => room.id === stay.roomId) || null
  const nights = getNights(stay.checkIn, stay.checkOut)
  const pricing = computePricing(selectedRoom, nights)
  const totalGuests = stay.guests.adults + stay.guests.children

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    if (!otpSent || resendIn <= 0) return undefined
    const timer = window.setTimeout(() => {
      setResendIn((current) => (current <= 1 ? 0 : current - 1))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [otpSent, resendIn])

  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step, confirmed])

  const handleMobileChange = (value) => {
    setMobile(value.replace(/\D/g, '').slice(0, 10))
    if (mobileError) setMobileError('')
  }

  const sendOtp = () => {
    if (!isValidMobile(mobile)) {
      setMobileError(
        'Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.',
      )
      return
    }
    setGeneratedOtp(generateOtp())
    setOtpSent(true)
    setOtpDigits(createEmptyOtp())
    setOtpError('')
    setMobileError('')
    setResendIn(30)
  }

  const handleResendOtp = () => {
    if (resendIn > 0) return
    setGeneratedOtp(generateOtp())
    setOtpDigits(createEmptyOtp())
    setOtpError('')
    setResendIn(30)
  }

  const handleOtpChange = (next) => {
    setOtpDigits(next)
    if (otpError) setOtpError('')
  }

  const handleUseDemoOtp = () => {
    if (!generatedOtp) return
    setOtpDigits(generatedOtp.split(''))
    setOtpError('')
  }

  const handleChangeNumber = () => {
    setOtpSent(false)
    setMobileVerified(false)
    setOtpDigits(createEmptyOtp())
    setGeneratedOtp('')
    setOtpError('')
    setResendIn(0)
  }

  const verifyOtp = () => {
    const code = otpDigits.join('')
    if (code.length !== 6) {
      setOtpError('Enter the complete 6-digit OTP.')
      return
    }
    if (code !== generatedOtp) {
      setOtpError('That code doesn’t match. Please check and try again.')
      return
    }
    setMobileVerified(true)
    setOtpError('')
    setStep(2)
  }

  const handleDateChange = (field, value) => {
    setStayError('')
    setStay((previous) => {
      const next = { ...previous, [field]: value }
      if (
        field === 'checkIn' &&
        next.checkOut &&
        value &&
        next.checkOut <= value
      ) {
        next.checkOut = ''
      }
      return next
    })
  }

  const handleGuestsChange = (guests) => {
    setStayError('')
    setStay((previous) => ({ ...previous, guests }))
  }

  const handleRoomChange = (roomId) => {
    setStayError('')
    setStay((previous) => ({ ...previous, roomId }))
  }

  const validateStay = () => {
    if (!stay.checkIn || !stay.checkOut) {
      return 'Please select both check-in and check-out dates.'
    }
    if (stay.checkIn < todayISO()) {
      return 'Check-in date cannot be in the past.'
    }
    if (nights <= 0) {
      return 'Check-out must be after check-in.'
    }
    if (!selectedRoom) {
      return 'Please choose a room for your stay.'
    }
    const capacity = getRoomCapacity(selectedRoom)
    if (totalGuests > capacity) {
      return `${selectedRoom.name} accommodates up to ${capacity} ${
        capacity === 1 ? 'guest' : 'guests'
      }. Choose a larger room or reduce the number of guests.`
    }
    return ''
  }

  const handleGuestChange = (field, value) => {
    const nextValue =
      field === 'pincode' ? value.replace(/\D/g, '').slice(0, 6) : value
    setGuest((previous) => ({ ...previous, [field]: nextValue }))
    setDetailsErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  }

  const validateGuestDetails = () => {
    const errors = {}
    if (guest.firstName.trim().length < 2) {
      errors.firstName = 'Enter your first name.'
    }
    if (guest.lastName.trim().length < 1) {
      errors.lastName = 'Enter your last name.'
    }
    if (!isValidEmail(guest.email.trim())) {
      errors.email = 'Enter a valid email address.'
    }
    if (guest.address.trim().length < 5) {
      errors.address = 'Enter your full address.'
    }
    if (!guest.city.trim()) {
      errors.city = 'Enter your city.'
    }
    if (!guest.state.trim()) {
      errors.state = 'Enter your state.'
    }
    if (!isValidPincode(guest.pincode.trim())) {
      errors.pincode = 'Enter a valid 6-digit PIN code.'
    }
    if (!guest.country.trim()) {
      errors.country = 'Enter your country.'
    }
    return errors
  }

  const handleConsentChange = (value) => {
    setConsent(value)
    if (value) setConsentError('')
  }

  const confirmBooking = () => {
    const booking = {
      id: generateBookingId(),
      createdAt: new Date().toISOString(),
      mobile,
      guest: {
        firstName: guest.firstName.trim(),
        lastName: guest.lastName.trim(),
        email: guest.email.trim(),
        address: guest.address.trim(),
        city: guest.city.trim(),
        state: guest.state.trim(),
        pincode: guest.pincode.trim(),
        country: guest.country.trim(),
        arrivalTime: guest.arrivalTime,
        requests: guest.requests.trim(),
      },
      stay: {
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        nights,
        guests: { ...stay.guests },
        room: selectedRoom,
      },
      pricing,
      payment: 'Pay at check-in',
    }

    try {
      const raw = window.localStorage.getItem('joysstay_bookings')
      const stored = raw ? JSON.parse(raw) : []
      const nextList = Array.isArray(stored) ? [...stored, booking] : [booking]
      window.localStorage.setItem('joysstay_bookings', JSON.stringify(nextList))
    } catch {
      /* Storage can be unavailable — the confirmation still renders. */
    }

    setConfirmed(booking)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (confirmed) return

    if (step === 1) {
      if (mobileVerified) {
        setStep(2)
      } else if (!otpSent) {
        sendOtp()
      } else {
        verifyOtp()
      }
      return
    }

    if (step === 2) {
      const error = validateStay()
      if (error) {
        setStayError(error)
        return
      }
      setStep(3)
      return
    }

    if (step === 3) {
      const errors = validateGuestDetails()
      if (Object.keys(errors).length > 0) {
        setDetailsErrors(errors)
        const firstField = Object.keys(errors)[0]
        window.requestAnimationFrame(() => {
          document.getElementById(GUEST_FIELD_IDS[firstField])?.focus()
        })
        return
      }
      setStep(4)
      return
    }

    if (step === 4) {
      if (!consent) {
        setConsentError('Please accept the terms to confirm your booking.')
        return
      }
      confirmBooking()
    }
  }

  const handleBack = () => {
    setStep((current) => Math.max(1, current - 1))
  }

  const handleDownload = () => {
    if (!confirmed) return
    const lines = [
      'JOYSSTAY — BOOKING CONFIRMATION',
      '================================',
      `Booking ID: ${confirmed.id}`,
      `Booked on: ${new Date(confirmed.createdAt).toLocaleString('en-IN')}`,
      '',
      'GUEST',
      `Name: ${confirmed.guest.firstName} ${confirmed.guest.lastName}`,
      `Mobile: +91 ${confirmed.mobile}`,
      `Email: ${confirmed.guest.email}`,
      `Address: ${confirmed.guest.address}, ${confirmed.guest.city}, ${confirmed.guest.state} ${confirmed.guest.pincode}, ${confirmed.guest.country}`,
      confirmed.guest.arrivalTime
        ? `Arrival: ${confirmed.guest.arrivalTime}`
        : null,
      confirmed.guest.requests
        ? `Special requests: ${confirmed.guest.requests}`
        : null,
      '',
      'STAY',
      `Room: ${confirmed.stay.room.name}`,
      `Check-in: ${formatLongDate(confirmed.stay.checkIn)} (from 2:00 PM)`,
      `Check-out: ${formatLongDate(confirmed.stay.checkOut)} (until 11:00 AM)`,
      `Nights: ${confirmed.stay.nights}`,
      `Guests: ${formatGuestBreakdown(confirmed.stay.guests)}`,
      '',
      'PAYMENT',
      `Room charges: ${formatINR(confirmed.pricing.roomTotal)}`,
      `Taxes & fees (12% GST): ${formatINR(confirmed.pricing.taxes)}`,
      `Total payable at check-in: ${formatINR(confirmed.pricing.total)}`,
      '',
      'JoysStay, Thrissur, Kerala · +91 98765 43210 · hello@joysstay.com',
    ].filter((line) => line !== null)

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `JoysStay-${confirmed.id}.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const primaryLabel = confirmed
    ? ''
    : step === 1
      ? mobileVerified
        ? 'Continue'
        : otpSent
          ? 'Verify & Continue'
          : 'Send OTP'
      : step === 2
        ? 'Continue'
        : step === 3
          ? 'Review Booking'
          : 'Confirm Booking'

  return createPortal(
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[200] overflow-y-auto bg-[#071827]/72 backdrop-blur-sm sm:px-4 sm:py-4"
    >
      <div className="flex min-h-full items-start justify-center sm:items-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-title"
          className="relative mx-auto flex w-full max-w-[1120px] flex-col overflow-hidden bg-[#fbf9f5] shadow-[0_30px_80px_rgba(4,16,28,0.45)] sm:rounded-[28px] lg:max-h-[calc(100vh-32px)] lg:flex-row"
        >
          <div
            ref={scrollRef}
            className="min-w-0 flex-1 lg:max-h-[calc(100vh-32px)] lg:overflow-y-auto"
          >
            <div className="flex flex-col">
              <div className="px-5 pt-4 sm:px-8 sm:pt-5 lg:px-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-forest">
                    <img
                      src="/pictures/joysstay-logo-blue.png"
                      alt="JoysStay — Comfort Stay Always"
                      className="h-[34px] w-auto object-contain"
                    />
                    <span className="text-[20px] font-bold tracking-[-0.02em]">
                      JoysStay
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close booking window"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted shadow-sm transition hover:border-[#0e283e]/25 hover:text-ink"
                  >
                    <X className="h-[18px] w-[18px]" />
                  </button>
                </div>

                {!confirmed && (
                  <>
                    <div className="mt-3 sm:mt-4">
                      <div className="flex items-center gap-2">
                        {STEPS.map((item, index) => {
                          const complete = step > item.id
                          const current = step === item.id
                          return (
                            <Fragment key={item.id}>
                              <div className="flex min-w-0 items-center gap-2">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                                    complete
                                      ? 'bg-forest text-white'
                                      : current
                                        ? 'bg-[#e8ce9c] text-forest ring-4 ring-[#e8ce9c]/25'
                                        : 'bg-[#0e283e]/7 text-ink-muted'
                                  }`}
                                >
                                  {complete ? (
                                    <Check
                                      className="h-3.5 w-3.5"
                                      strokeWidth={2.6}
                                    />
                                  ) : (
                                    item.id
                                  )}
                                </span>
                                <span
                                  className={`hidden whitespace-nowrap text-[11px] font-semibold sm:block ${
                                    current
                                      ? 'text-ink'
                                      : complete
                                        ? 'text-forest'
                                        : 'text-ink-muted'
                                  }`}
                                >
                                  {item.label}
                                </span>
                              </div>
                              {index < STEPS.length - 1 && (
                                <span
                                  className={`h-px min-w-[12px] flex-1 ${
                                    complete
                                      ? 'bg-forest/35'
                                      : 'bg-[#0e283e]/10'
                                  }`}
                                />
                              )}
                            </Fragment>
                          )
                        })}
                      </div>
                      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted sm:hidden">
                        Step {step} of {STEPS.length} ·{' '}
                        {STEPS[step - 1].label}
                      </p>
                    </div>

                    <MobileStaySummary
                      room={selectedRoom}
                      stay={stay}
                      nights={nights}
                      pricing={pricing}
                    />
                  </>
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col"
              >
                <div className="px-5 py-4 sm:px-8 sm:py-5 lg:px-10">
                  {confirmed ? (
                    <SuccessStep
                      booking={confirmed}
                      onClose={onClose}
                      onDownload={handleDownload}
                    />
                  ) : step === 1 ? (
                    <MobileStep
                      mobile={mobile}
                      onMobileChange={handleMobileChange}
                      mobileError={mobileError}
                      otpSent={otpSent}
                      otp={otpDigits}
                      onOtpChange={handleOtpChange}
                      otpError={otpError}
                      generatedOtp={generatedOtp}
                      resendIn={resendIn}
                      onResend={handleResendOtp}
                      onChangeNumber={handleChangeNumber}
                      mobileVerified={mobileVerified}
                      onUseDemoOtp={handleUseDemoOtp}
                    />
                  ) : step === 2 ? (
                    <StayStep
                      stay={stay}
                      onDateChange={handleDateChange}
                      onGuestsChange={handleGuestsChange}
                      onRoomChange={handleRoomChange}
                      stayError={stayError}
                    />
                  ) : step === 3 ? (
                    <GuestDetailsStep
                      mobile={mobile}
                      guest={guest}
                      errors={detailsErrors}
                      onChange={handleGuestChange}
                    />
                  ) : (
                    <ReviewStep
                      stay={stay}
                      room={selectedRoom}
                      guest={guest}
                      mobile={mobile}
                      nights={nights}
                      consent={consent}
                      onConsentChange={handleConsentChange}
                      consentError={consentError}
                      onEditStep={setStep}
                    />
                  )}
                </div>

                {!confirmed && (
                  <div className="border-t border-[#0e283e]/8 bg-[#fbf9f5] px-5 py-3.5 sm:px-8 lg:px-10">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={handleBack}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 self-start rounded-full border border-[#0e283e]/12 bg-white px-4 py-2.5 text-[12.5px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f5f2ec] active:scale-[0.98]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          Back
                        </button>
                      ) : (
                        <span className="hidden items-center gap-1.5 text-[10.5px] font-medium text-ink-muted sm:inline-flex">
                          <ShieldCheck className="h-3.5 w-3.5 text-forest" />
                          Secured with OTP verification
                        </span>
                      )}
                      <button
                        type="submit"
                        className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-6 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_10px_24px_rgba(14,40,62,0.22)] transition-all duration-200 hover:bg-forest-deep active:scale-[0.98] sm:ml-auto sm:w-auto"
                      >
                        {primaryLabel}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>

          <BookingSummary
            room={selectedRoom}
            stay={stay}
            nights={nights}
            pricing={pricing}
          />
        </div>
      </div>
    </div>,
    document.body,
  )
}
