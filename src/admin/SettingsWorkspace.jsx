import {
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Link,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'

const DEFAULT_SETTINGS = {
  propertyName: 'JoysStay',
  tagline: 'A calm boutique stay in Thrissur, Kerala',
  phone: '+91 98765 43210',
  email: 'hello@joysstay.com',
  address: 'Thrissur, Kerala, India',
  checkInTime: '14:00',
  checkOutTime: '11:00',
  currency: 'INR',
  taxRate: '12',
  paymentMode: 'Pay at check-in',
  minimumStay: '1',
  freeCancellationHours: '24',
  cancellationPolicy:
    'Free cancellation up to 24 hours before check-in. Later cancellations may be charged for one night.',
  houseRules:
    'Valid government-issued ID is required for all guests. Quiet hours after 10:00 PM. Smoking is not allowed inside rooms.',
  checkInInstructions:
    'Please carry a valid ID and contact the host 30 minutes before your arrival time.',
  acceptBookings: true,
  instantConfirmation: true,
  emailNotifications: true,
  whatsappUpdates: false,
  idRequired: true,
  petsAllowed: false,
  instagram: 'https://www.instagram.com/joysstay',
  facebook: 'https://www.facebook.com/joysstay',
  whatsapp: 'https://wa.me/919876543210',
  mapUrl: 'https://maps.google.com/?q=JoysStay+Thrissur',
}

const PASSWORD_RULES = [
  { key: 'length', label: '8+ characters' },
  { key: 'uppercase', label: 'Uppercase' },
  { key: 'number', label: 'Number' },
  { key: 'symbol', label: 'Symbol' },
]

const inputBase =
  'h-10 w-full rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] text-[12px] font-medium text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-[#1a4468] focus:bg-white focus:ring-2 focus:ring-[#1a4468]/10'

function getPasswordChecks(password) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  }
}

function Field({ label, htmlFor, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1 block text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted"
      >
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1 text-[9.5px] leading-snug text-ink-muted">{hint}</p>
      )}
    </div>
  )
}

function TextInput({
  id,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  ...props
}) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8f7443]" />
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${inputBase} ${Icon ? 'pl-8 pr-3' : 'px-3'} ${
          type === 'time' ? '[color-scheme:light]' : ''
        }`}
        {...props}
      />
    </div>
  )
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  show,
  onToggle,
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`${inputBase} px-3 pr-9`}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-[#0e283e]/8 hover:text-ink"
      >
        {show ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  )
}

function SelectInput({ id, value, onChange, options }) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${inputBase} cursor-pointer appearance-none px-3 pr-8`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238f7443' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 10px center',
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

function TextArea({ id, value, onChange, rows = 3, placeholder }) {
  return (
    <textarea
      id={id}
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full resize-y rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-3 py-2 text-[12px] font-medium leading-relaxed text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-[#1a4468] focus:bg-white focus:ring-2 focus:ring-[#1a4468]/10"
    />
  )
}

function ToggleRow({ id, label, description, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-[#0e283e]/8 bg-[#fbfaf7] px-3 py-2.5 transition hover:border-[#0e283e]/16"
    >
      <span className="min-w-0">
        <span className="block text-[12px] font-semibold leading-snug text-ink">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[10px] leading-snug text-ink-muted">
            {description}
          </span>
        )}
      </span>
      <span className="relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="absolute inset-0 rounded-full bg-[#d5dce3] transition peer-checked:bg-[#1f6b48] peer-focus-visible:ring-2 peer-focus-visible:ring-[#1a4468]/30 peer-focus-visible:ring-offset-2" />
        <span className="relative ml-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition peer-checked:translate-x-4" />
      </span>
    </label>
  )
}

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
  className = '',
}) {
  return (
    <section
      className={`rounded-[20px] border border-[#0e283e]/8 bg-white p-4 shadow-[0_8px_24px_rgba(14,40,62,0.05)] sm:p-5 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0e283e]/8 text-[#173e5e]">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[18px] font-semibold leading-tight text-ink">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function StatusChip({ dirty, saved }) {
  if (dirty) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#ecd3a0] bg-[#fdf3df] px-2.5 py-1 text-[9.5px] font-semibold text-[#9a6515]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#c8861a]" />
        Unsaved changes
      </span>
    )
  }
  if (saved) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#b9dfc7] bg-[#eaf7ee] px-2.5 py-1 text-[9.5px] font-semibold text-[#1f6b48]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2e7d5b]" />
        Saved
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#d3dbe2] bg-[#eef1f4] px-2.5 py-1 text-[9.5px] font-semibold text-[#475467]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#667085]" />
      All changes saved
    </span>
  )
}

export default function SettingsWorkspace() {
  const [savedSettings, setSavedSettings] = useState(DEFAULT_SETTINGS)
  const [form, setForm] = useState(DEFAULT_SETTINGS)
  const [justSaved, setJustSaved] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    next: '',
    confirm: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)

  const isDirty = JSON.stringify(form) !== JSON.stringify(savedSettings)
  const isSaved = !isDirty && justSaved

  const passwordChecks = getPasswordChecks(passwordForm.next)
  const passwordScore = Object.values(passwordChecks).filter(Boolean).length
  const strengthMeta = [
    { label: 'Add a password', color: '#c4beb4' },
    { label: 'Weak', color: '#d92d20' },
    { label: 'Fair', color: '#c8861a' },
    { label: 'Good', color: '#6a8f3c' },
    { label: 'Strong', color: '#2e7d5b' },
  ][passwordScore]
  const strengthColor =
    passwordScore < 2
      ? 'bg-[#d92d20]'
      : passwordScore === 2
        ? 'bg-[#c8861a]'
        : passwordScore === 3
          ? 'bg-[#6a8f3c]'
          : 'bg-[#2e7d5b]'

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setJustSaved(false)
  }

  const handleReset = () => {
    setForm(savedSettings)
    setJustSaved(false)
  }

  const handleSave = () => {
    if (!isDirty) return
    setSavedSettings(form)
    setJustSaved(true)
  }

  const updatePasswordField = (field, value) => {
    setPasswordForm((current) => ({ ...current, [field]: value }))
    setPasswordError('')
    setPasswordSaved(false)
  }

  const toggleShowPassword = (field) => {
    setShowPasswords((current) => ({ ...current, [field]: !current[field] }))
  }

  const handlePasswordSubmit = (event) => {
    event.preventDefault()
    if (!passwordForm.current) {
      setPasswordError('Enter your current password.')
      setPasswordSaved(false)
      return
    }
    if (!Object.values(passwordChecks).every(Boolean)) {
      setPasswordError(
        'New password must be 8+ characters with an uppercase letter, number, and symbol.',
      )
      setPasswordSaved(false)
      return
    }
    if (passwordForm.next === passwordForm.current) {
      setPasswordError(
        'New password must be different from your current password.',
      )
      setPasswordSaved(false)
      return
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setPasswordError('New passwords do not match.')
      setPasswordSaved(false)
      return
    }

    setPasswordError('')
    setPasswordSaved(true)
    setPasswordForm({ current: '', next: '', confirm: '' })
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="rounded-[18px] border border-[#0e283e]/8 bg-white px-3 py-2.5 shadow-[0_5px_14px_rgba(14,40,62,0.04)]">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
              Property settings
            </p>
            <StatusChip dirty={isDirty} saved={isSaved} />
          </div>

          <div className="flex items-center gap-2 max-sm:w-full">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isDirty}
              className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#0e283e]/12 disabled:hover:bg-white sm:flex-none"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#8f7443]" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!isDirty}
              className={`inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 text-[11px] font-semibold text-white transition disabled:cursor-not-allowed sm:flex-none ${
                isDirty
                  ? 'bg-[#102c44] hover:bg-[#173e5e]'
                  : isSaved
                    ? 'bg-[#1f6b48]'
                    : 'bg-[#102c44]/35'
              }`}
            >
              {isSaved ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {isSaved ? 'Saved' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <SectionCard
          icon={Building2}
          title="Property details"
          description="Public contact details and location shown to guests."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Property name" htmlFor="settings-property-name">
              <TextInput
                id="settings-property-name"
                value={form.propertyName}
                onChange={(value) => updateField('propertyName', value)}
                placeholder="JoysStay"
              />
            </Field>
            <Field label="Tagline" htmlFor="settings-tagline">
              <TextInput
                id="settings-tagline"
                value={form.tagline}
                onChange={(value) => updateField('tagline', value)}
                placeholder="A calm stay in Kerala"
              />
            </Field>
            <Field label="Phone number" htmlFor="settings-phone">
              <TextInput
                id="settings-phone"
                type="tel"
                icon={Phone}
                value={form.phone}
                onChange={(value) => updateField('phone', value)}
                placeholder="+91 98765 43210"
              />
            </Field>
            <Field label="Email address" htmlFor="settings-email">
              <TextInput
                id="settings-email"
                type="email"
                icon={Mail}
                value={form.email}
                onChange={(value) => updateField('email', value)}
                placeholder="hello@joysstay.com"
              />
            </Field>
            <Field
              label="Address / location"
              htmlFor="settings-address"
              className="sm:col-span-2"
            >
              <TextInput
                id="settings-address"
                icon={MapPin}
                value={form.address}
                onChange={(value) => updateField('address', value)}
                placeholder="Thrissur, Kerala, India"
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          icon={CalendarDays}
          title="Booking & stay rules"
          description="Timings, pricing defaults, and payment preferences."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Check-in time" htmlFor="settings-checkin">
              <TextInput
                id="settings-checkin"
                type="time"
                value={form.checkInTime}
                onChange={(value) => updateField('checkInTime', value)}
              />
            </Field>
            <Field label="Check-out time" htmlFor="settings-checkout">
              <TextInput
                id="settings-checkout"
                type="time"
                value={form.checkOutTime}
                onChange={(value) => updateField('checkOutTime', value)}
              />
            </Field>
            <Field label="Currency" htmlFor="settings-currency">
              <SelectInput
                id="settings-currency"
                value={form.currency}
                onChange={(value) => updateField('currency', value)}
                options={[
                  { value: 'INR', label: 'INR — Indian Rupee (₹)' },
                  { value: 'USD', label: 'USD — US Dollar ($)' },
                  { value: 'AED', label: 'AED — UAE Dirham (AED)' },
                ]}
              />
            </Field>
            <Field label="GST rate (%)" htmlFor="settings-tax">
              <TextInput
                id="settings-tax"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.taxRate}
                onChange={(value) => updateField('taxRate', value)}
              />
            </Field>
            <Field label="Payment mode" htmlFor="settings-payment">
              <SelectInput
                id="settings-payment"
                value={form.paymentMode}
                onChange={(value) => updateField('paymentMode', value)}
                options={[
                  { value: 'Pay at check-in', label: 'Pay at check-in' },
                  { value: '50% advance', label: '50% advance payment' },
                  {
                    value: 'Full payment online',
                    label: 'Full payment online',
                  },
                ]}
              />
            </Field>
            <Field label="Minimum stay (nights)" htmlFor="settings-min-stay">
              <TextInput
                id="settings-min-stay"
                type="number"
                min="1"
                value={form.minimumStay}
                onChange={(value) => updateField('minimumStay', value)}
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          icon={Globe}
          title="Social & links"
          description="Links shown in the website footer and contact sections."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Instagram URL" htmlFor="settings-instagram">
              <TextInput
                id="settings-instagram"
                icon={Link}
                type="url"
                value={form.instagram}
                onChange={(value) => updateField('instagram', value)}
              />
            </Field>
            <Field label="Facebook URL" htmlFor="settings-facebook">
              <TextInput
                id="settings-facebook"
                icon={Link}
                type="url"
                value={form.facebook}
                onChange={(value) => updateField('facebook', value)}
              />
            </Field>
            <Field label="WhatsApp link" htmlFor="settings-whatsapp">
              <TextInput
                id="settings-whatsapp"
                icon={MessageCircle}
                value={form.whatsapp}
                onChange={(value) => updateField('whatsapp', value)}
              />
            </Field>
            <Field label="Google Maps link" htmlFor="settings-map">
              <TextInput
                id="settings-map"
                icon={MapPin}
                value={form.mapUrl}
                onChange={(value) => updateField('mapUrl', value)}
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          icon={Bell}
          title="Booking preferences"
          description="Control how reservations and updates are handled."
        >
          <div className="grid gap-2">
            <ToggleRow
              id="settings-accept-bookings"
              label="Accept new bookings"
              description="Allow guests to reserve rooms from the website."
              checked={form.acceptBookings}
              onChange={(value) => updateField('acceptBookings', value)}
            />
            <ToggleRow
              id="settings-instant-confirmation"
              label="Instant confirmation"
              description="Confirm website bookings automatically."
              checked={form.instantConfirmation}
              onChange={(value) => updateField('instantConfirmation', value)}
            />
            <ToggleRow
              id="settings-email-notifications"
              label="Email notifications"
              description="Send booking details to guests and the front desk."
              checked={form.emailNotifications}
              onChange={(value) => updateField('emailNotifications', value)}
            />
            <ToggleRow
              id="settings-whatsapp-updates"
              label="WhatsApp updates"
              description="Share booking confirmations over WhatsApp."
              checked={form.whatsappUpdates}
              onChange={(value) => updateField('whatsappUpdates', value)}
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={ShieldCheck}
          title="Policies & guest guidance"
          description="Cancellation terms and instructions shared with guests."
        >
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-3">
                <Field
                  label="Cancellation policy"
                  htmlFor="settings-cancellation-policy"
                >
                  <TextArea
                    id="settings-cancellation-policy"
                    value={form.cancellationPolicy}
                    onChange={(value) =>
                      updateField('cancellationPolicy', value)
                    }
                  />
                </Field>
                <Field label="House rules" htmlFor="settings-house-rules">
                  <TextArea
                    id="settings-house-rules"
                    value={form.houseRules}
                    onChange={(value) => updateField('houseRules', value)}
                  />
                </Field>
              </div>

              <div className="space-y-3">
                <Field
                  label="Free cancellation window"
                  htmlFor="settings-cancellation-window"
                >
                  <SelectInput
                    id="settings-cancellation-window"
                    value={form.freeCancellationHours}
                    onChange={(value) =>
                      updateField('freeCancellationHours', value)
                    }
                    options={[
                      { value: '0', label: 'No free cancellation' },
                      { value: '12', label: '12 hours before check-in' },
                      { value: '24', label: '24 hours before check-in' },
                      { value: '48', label: '48 hours before check-in' },
                      { value: '72', label: '72 hours before check-in' },
                    ]}
                  />
                </Field>
                <Field
                  label="Check-in instructions"
                  htmlFor="settings-checkin-instructions"
                >
                  <TextArea
                    id="settings-checkin-instructions"
                    rows={4}
                    value={form.checkInInstructions}
                    onChange={(value) =>
                      updateField('checkInInstructions', value)
                    }
                  />
                </Field>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <ToggleRow
                id="settings-id-required"
                label="ID required at check-in"
                description="Ask every guest for a valid government ID."
                checked={form.idRequired}
                onChange={(value) => updateField('idRequired', value)}
              />
              <ToggleRow
                id="settings-pets-allowed"
                label="Pets allowed"
                description="Allow guests to bring pets on request."
                checked={form.petsAllowed}
                onChange={(value) => updateField('petsAllowed', value)}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Lock}
          title="Security & password"
          description="Update the password used to access this admin panel."
        >
          <form onSubmit={handlePasswordSubmit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Current password"
                htmlFor="settings-current-password"
                className="sm:col-span-2"
              >
                <PasswordInput
                  id="settings-current-password"
                  value={passwordForm.current}
                  onChange={(value) =>
                    updatePasswordField('current', value)
                  }
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  show={showPasswords.current}
                  onToggle={() => toggleShowPassword('current')}
                />
              </Field>
              <Field
                label="New password"
                htmlFor="settings-new-password"
              >
                <PasswordInput
                  id="settings-new-password"
                  value={passwordForm.next}
                  onChange={(value) => updatePasswordField('next', value)}
                  placeholder="New password"
                  autoComplete="new-password"
                  show={showPasswords.next}
                  onToggle={() => toggleShowPassword('next')}
                />
              </Field>
              <Field
                label="Confirm new password"
                htmlFor="settings-confirm-password"
              >
                <PasswordInput
                  id="settings-confirm-password"
                  value={passwordForm.confirm}
                  onChange={(value) => updatePasswordField('confirm', value)}
                  placeholder="Repeat new password"
                  autoComplete="new-password"
                  show={showPasswords.confirm}
                  onToggle={() => toggleShowPassword('confirm')}
                />
              </Field>
            </div>

            <div className="rounded-xl border border-[#0e283e]/8 bg-[#fbfaf8] px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Password strength
                </p>
                <span
                  className="text-[9.5px] font-bold"
                  style={{ color: strengthMeta.color }}
                >
                  {strengthMeta.label}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1.5 rounded-full transition ${
                      index < passwordScore
                        ? strengthColor
                        : 'bg-[#e6ded2]'
                    }`}
                  />
                ))}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">
                {PASSWORD_RULES.map((rule) => {
                  const met = passwordChecks[rule.key]
                  return (
                    <span
                      key={rule.key}
                      className={`flex items-center gap-1 text-[9.5px] font-medium ${
                        met ? 'text-[#1f6b48]' : 'text-ink-muted'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3 w-3 shrink-0 ${
                          met ? 'text-[#2e7d5b]' : 'text-[#c4beb4]'
                        }`}
                      />
                      {rule.label}
                    </span>
                  )
                })}
              </div>
            </div>

            {passwordError && (
              <p
                role="alert"
                className="rounded-xl border border-[#f2c1bc] bg-[#fdebe9] px-3 py-2 text-[10.5px] font-medium leading-snug text-[#b42318]"
              >
                {passwordError}
              </p>
            )}
            {passwordSaved && (
              <p
                role="status"
                className="flex items-center gap-1.5 rounded-xl border border-[#b9dfc7] bg-[#eaf7ee] px-3 py-2 text-[10.5px] font-semibold text-[#1f6b48]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                Password updated successfully.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0e283e]/8 pt-3">
              <p className="text-[9.5px] leading-snug text-ink-muted">
                Use 8+ characters with uppercase, number, and symbol.
              </p>
              <button
                type="submit"
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#102c44] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#173e5e]"
              >
                <Lock className="h-3.5 w-3.5" />
                Update password
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </div>
  )
}
