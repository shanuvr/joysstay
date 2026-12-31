import { Fragment, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Check, ShieldCheck, X } from 'lucide-react'
import { ROOMS } from '../../data/rooms'
import {
  computePricing,
  generateBookingId,
  getNights,
  getRoomCapacity,
  isValidEmail,
  isValidMobile,
  todayISO,
} from '../../utils/booking'
import { downloadBookingPdf } from '../../utils/bookingPdf'
import { BookingSummary, MobileStaySummary } from './BookingSummary'
import {
  GuestDetailsStep,
  PaymentStep,
  ReviewStep,
  StayStep,
  SuccessStep,
} from './BookingSteps'

const STEPS = [
  { id: 1, label: 'Guest' },
  { id: 2, label: 'Stay & Room' },
  { id: 3, label: 'Payment' },
  { id: 4, label: 'Review' },
]

const GUEST_FIELD_IDS = {
  firstName: 'guest-first-name',
  lastName: 'guest-last-name',
  email: 'guest-email',
  country: 'guest-country',
  mobile: 'guest-mobile',
}

const PAYMENT_FIELD_IDS = {
  cardName: 'payment-card-name',
  cardNumber: 'payment-card-number',
  cardExpiry: 'payment-card-expiry',
  cardCvc: 'payment-card-cvc',
  upiId: 'payment-upi',
  bank: 'payment-bank',
}

function getPaymentLabel(payment) {
  switch (payment.method) {
    case 'card':
      return `Card ending ${payment.card.number.slice(-4) || '••••'}`
    case 'upi':
      return `UPI · ${payment.upiId.trim()}`
    case 'wallet':
      return payment.wallet || 'Digital payment'
    case 'netbanking':
      return `${payment.bank || 'Bank'} (Net Banking)`
    case 'checkin':
      return 'Pay at check-in'
    default:
      return 'Pay at check-in'
  }
}

export default function BookingDialog({ initial, onClose }) {
  const [step, setStep] = useState(1)
  const [confirmed, setConfirmed] = useState(null)
  const overlayRef = useRef(null)
  const scrollRef = useRef(null)

  const initialRoomId =
    initial?.roomId && ROOMS.some((room) => room.id === initial.roomId)
      ? initial.roomId
      : ''

  const [stay, setStay] = useState(() => {
    const initialGuests = initial?.guests || {}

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
      roomId: initialRoomId,
    }
  })
  const [stayError, setStayError] = useState('')

  const [mobile, setMobile] = useState('')
  const [guest, setGuest] = useState({
    firstName: '',
    lastName: '',
    email: '',
    country: 'India',
  })
  const [detailsErrors, setDetailsErrors] = useState({})

  const [payment, setPayment] = useState({
    method: 'card',
    card: { name: '', number: '', expiry: '', cvc: '' },
    upiId: '',
    wallet: '',
    bank: '',
  })
  const [paymentErrors, setPaymentErrors] = useState({})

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
    overlayRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step, confirmed])

  const handleMobileChange = (value) => {
    setMobile(value.replace(/\D/g, '').slice(0, 10))
    setDetailsErrors((previous) => {
      if (!previous.mobile) return previous
      const next = { ...previous }
      delete next.mobile
      return next
    })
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
    setGuest((previous) => ({ ...previous, [field]: value }))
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
    if (!guest.country.trim()) {
      errors.country = 'Select your country/region of residence.'
    }
    if (!isValidMobile(mobile)) {
      errors.mobile =
        'Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.'
    }
    return errors
  }

  const handlePaymentMethodChange = (method) => {
    setPayment((previous) => ({ ...previous, method }))
    setPaymentErrors({})
  }

  const handleCardChange = (field, value) => {
    let next = value
    if (field === 'number') next = value.replace(/\D/g, '').slice(0, 16)
    if (field === 'expiry') next = value.replace(/\D/g, '').slice(0, 4)
    if (field === 'cvc') next = value.replace(/\D/g, '').slice(0, 4)
    setPayment((previous) => ({
      ...previous,
      card: { ...previous.card, [field]: next },
    }))
    setPaymentErrors((previous) => {
      if (Object.keys(previous).length === 0) return previous
      const nextErrors = { ...previous }
      const errorKey =
        field === 'name'
          ? 'cardName'
          : field === 'number'
            ? 'cardNumber'
            : field === 'expiry'
              ? 'cardExpiry'
              : 'cardCvc'
      delete nextErrors[errorKey]
      return nextErrors
    })
  }

  const handleUpiChange = (value) => {
    setPayment((previous) => ({ ...previous, upiId: value }))
    setPaymentErrors((previous) => {
      if (!previous.upiId) return previous
      const next = { ...previous }
      delete next.upiId
      return next
    })
  }

  const handleWalletChange = (value) => {
    setPayment((previous) => ({ ...previous, wallet: value }))
    setPaymentErrors((previous) => {
      if (!previous.wallet) return previous
      const next = { ...previous }
      delete next.wallet
      return next
    })
  }

  const handleBankChange = (value) => {
    setPayment((previous) => ({ ...previous, bank: value }))
    setPaymentErrors((previous) => {
      if (!previous.bank) return previous
      const next = { ...previous }
      delete next.bank
      return next
    })
  }

  const validatePayment = () => {
    const errors = {}
    if (payment.method === 'card') {
      const digits = payment.card.number.replace(/\D/g, '')
      const month = Number(payment.card.expiry.slice(0, 2))
      if (payment.card.name.trim().length < 2) {
        errors.cardName = 'Enter the name on your card.'
      }
      if (digits.length < 16) {
        errors.cardNumber = 'Enter a valid 16-digit card number.'
      }
      if (payment.card.expiry.length !== 4 || month < 1 || month > 12) {
        errors.cardExpiry = 'Enter a valid expiry date (MM/YY).'
      }
      if (!/^\d{3,4}$/.test(payment.card.cvc)) {
        errors.cardCvc = 'Enter a valid CVC/CVV.'
      }
    }
    if (payment.method === 'upi') {
      if (!/^[\w.-]{2,}@[\w.-]{2,}$/.test(payment.upiId.trim())) {
        errors.upiId = 'Enter a valid UPI ID (e.g. yourname@bank).'
      }
    }
    if (payment.method === 'wallet' && !payment.wallet) {
      errors.wallet = 'Choose a wallet to continue.'
    }
    if (payment.method === 'netbanking' && !payment.bank) {
      errors.bank = 'Choose your bank to continue.'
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
        country: guest.country.trim(),
        address: '',
        city: '',
        state: '',
        pincode: '',
        arrivalTime: '',
        requests: '',
      },
      stay: {
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        nights,
        guests: { ...stay.guests },
        room: selectedRoom,
      },
      pricing,
      payment: getPaymentLabel(payment),
      paymentDetails: {
        method: payment.method,
        cardLast4:
          payment.method === 'card' ? payment.card.number.slice(-4) : '',
        cardName:
          payment.method === 'card' ? payment.card.name.trim() : '',
        upiId: payment.method === 'upi' ? payment.upiId.trim() : '',
        wallet: payment.method === 'wallet' ? payment.wallet : '',
        bank: payment.method === 'netbanking' ? payment.bank : '',
      },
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
      const errors = validateGuestDetails()
      if (Object.keys(errors).length > 0) {
        setDetailsErrors(errors)
        const firstField = Object.keys(errors)[0]
        window.requestAnimationFrame(() => {
          document.getElementById(GUEST_FIELD_IDS[firstField])?.focus()
        })
        return
      }
      if (!payment.card.name.trim()) {
        const fullName = `${guest.firstName} ${guest.lastName}`.trim()
        setPayment((previous) => ({
          ...previous,
          card: { ...previous.card, name: fullName },
        }))
      }
      if (validateStay() === '') {
        setStep(3)
      } else {
        setStep(2)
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
      const errors = validatePayment()
      if (Object.keys(errors).length > 0) {
        setPaymentErrors(errors)
        const firstField = Object.keys(errors)[0]
        window.requestAnimationFrame(() => {
          document.getElementById(PAYMENT_FIELD_IDS[firstField])?.focus()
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

  const handleDownload = async () => {
    if (!confirmed) return
    try {
      await downloadBookingPdf(confirmed)
    } catch (error) {
      console.error('Unable to generate booking PDF', error)
    }
  }

  const primaryLabel = confirmed
    ? ''
    : step === 1
      ? 'Continue'
      : step === 2
        ? 'Continue to Payment'
        : step === 3
          ? 'Review Booking'
          : payment.method === 'checkin'
            ? 'Confirm Booking'
            : 'Confirm & Pay'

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
          className="relative mx-auto flex w-full max-w-[940px] flex-col overflow-hidden bg-[#fbf9f5] shadow-[0_28px_72px_rgba(4,16,28,0.42)] sm:rounded-[24px] lg:max-h-[calc(100vh-32px)] lg:flex-row"
        >
          <div
            ref={scrollRef}
            className="min-w-0 flex-1 lg:max-h-[calc(100vh-32px)] lg:overflow-y-auto"
          >
            <div className="flex flex-col">
              <div className="px-5 pt-3.5 sm:px-6 sm:pt-4 lg:px-7">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center">
                    <img
                      src="/pictures/joysstay-logo-blue.png"
                      alt="JoysStay — Comfort Stay Always"
                      className="h-[32px] w-auto object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close booking window"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white text-ink-muted shadow-sm transition hover:border-[#0e283e]/25 hover:text-ink"
                  >
                    <X className="h-[17px] w-[17px]" />
                  </button>
                </div>

                {!confirmed && (
                  <>
                    <div className="mt-2.5 sm:mt-3">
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
                <div className="px-5 py-3.5 sm:px-6 sm:py-4 lg:px-7">
                  {confirmed ? (
                    <SuccessStep
                      booking={confirmed}
                      onClose={onClose}
                      onDownload={handleDownload}
                    />
                  ) : step === 1 ? (
                    <GuestDetailsStep
                      mobile={mobile}
                      guest={guest}
                      errors={detailsErrors}
                      onChange={handleGuestChange}
                      onMobileChange={handleMobileChange}
                    />
                  ) : step === 2 ? (
                    <StayStep
                      stay={stay}
                      onDateChange={handleDateChange}
                      onGuestsChange={handleGuestsChange}
                      onRoomChange={handleRoomChange}
                      stayError={stayError}
                      roomLocked={Boolean(initialRoomId)}
                    />
                  ) : step === 3 ? (
                    <PaymentStep
                      method={payment.method}
                      onMethodChange={handlePaymentMethodChange}
                      card={payment.card}
                      onCardChange={handleCardChange}
                      upiId={payment.upiId}
                      onUpiChange={handleUpiChange}
                      wallet={payment.wallet}
                      onWalletChange={handleWalletChange}
                      bank={payment.bank}
                      onBankChange={handleBankChange}
                      errors={paymentErrors}
                      guestName={`${guest.firstName} ${guest.lastName}`.trim()}
                      total={pricing.total}
                    />
                  ) : (
                    <ReviewStep
                      stay={stay}
                      room={selectedRoom}
                      guest={guest}
                      mobile={mobile}
                      nights={nights}
                      payment={getPaymentLabel(payment)}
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
                          Your details are secure and private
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
