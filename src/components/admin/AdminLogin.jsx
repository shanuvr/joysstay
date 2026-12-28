import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { JoysStayLogo } from '../hero/Icons'

// Placeholder credentials for local preview only.
// Replace handleSubmit with your real backend authentication API when ready.
const DEMO_USER = 'admin'
const DEMO_PASS = 'joysstay123'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [signedInUser, setSignedInUser] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanUser = username.trim()

    if (!cleanUser || !password) {
      setError('Please enter both your username and password.')
      return
    }

    setError('')
    setLoading(true)

    window.setTimeout(() => {
      setLoading(false)
      if (cleanUser === DEMO_USER && password === DEMO_PASS) {
        setSignedInUser(cleanUser)
      } else {
        setError('Invalid username or password. Please try again.')
      }
    }, 450)
  }

  const handleLogout = () => {
    setSignedInUser(null)
    setPassword('')
    setError('')
  }

  // Signed-in placeholder view ready for the real Admin Dashboard next
  if (signedInUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
        <div className="w-full max-w-[460px] rounded-[28px] border border-[#0e283e]/10 bg-white p-7 text-center shadow-[0_24px_60px_rgba(10,31,50,0.12)] sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#102c44] text-[#e8ce9c]">
            <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            Admin Portal
          </p>
          <h1 className="mt-1.5 font-display text-[30px] font-semibold text-ink">
            Welcome, {signedInUser}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
            You&apos;re signed in to the JoysStay admin area. Bookings, room
            management, and availability tools can be connected here next.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-forest/25 bg-transparent px-5 py-2.5 text-[13.5px] font-semibold text-ink transition-colors hover:bg-cream-soft"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>View Website</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#102c44] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1a4468]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-cream lg:grid-cols-[1.08fr_0.92fr]">
      {/* Left Twilight Visual Panel (desktop) */}
      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
        <img
          src="/pictures/hero_joysstay.jpg"
          alt="JoysStay Boutique Homestay illuminated entrance at dusk"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#091c2c]/95 via-[#0e283e]/65 to-[#102c44]/75"
        />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-2.5 text-white">
          <JoysStayLogo className="h-10 w-11 text-[#e8ce9c]" />
          <span className="text-[26px] font-bold tracking-[-0.02em]">
            JoysStay
          </span>
        </div>

        {/* Bottom Caption */}
        <div className="relative z-10 max-w-[440px]">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.24em] text-[#e8ce9c]">
            Admin Portal
          </p>
          <h2 className="mt-3 font-display text-[40px] font-medium leading-[1.12] text-white xl:text-[46px]">
            Manage stays with calm &amp; clarity.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-white/80">
            Access reservations, room availability, pricing updates, and guest
            inquiries from one quiet workspace.
          </p>
        </div>
      </aside>

      {/* Right Login Form Panel */}
      <main className="relative flex flex-col justify-between px-5 py-7 sm:px-10 lg:px-14 lg:py-10 xl:px-20">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#0e283e]/15 bg-white/80 px-4 py-2 text-[13px] font-medium text-ink shadow-sm transition-all hover:border-[#0e283e]/35 hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#102c44]" />
            <span>Back to Site</span>
          </Link>

          {/* Mobile brand mark */}
          <div className="flex items-center gap-1.5 text-[#102c44] lg:hidden">
            <JoysStayLogo className="h-7 w-8 text-[#c9a35f]" />
            <span className="text-[19px] font-bold tracking-[-0.02em]">
              JoysStay
            </span>
          </div>
        </div>

        {/* Centered Card */}
        <div className="mx-auto my-10 w-full max-w-[400px] lg:my-0">
          <div className="rounded-[26px] border border-[#0e283e]/8 bg-white p-6 shadow-[0_20px_50px_rgba(10,31,50,0.08)] sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8f7443]">
              Admin Portal
            </p>
            <h1 className="mt-2 font-display text-[32px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[38px]">
              Sign in
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
              Enter your username and password to access the dashboard.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
              {/* Username */}
              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink"
                >
                  Username
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#626f7a]"
                    strokeWidth={1.75}
                  />
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Enter username"
                    className="w-full rounded-xl border border-[#0e283e]/16 bg-[#fbfaf7] py-3 pl-11 pr-4 text-[14px] text-ink placeholder:text-[#8b96a0] transition-all focus:border-[#1a4468] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1a4468]/12"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#626f7a]"
                    strokeWidth={1.75}
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-[#0e283e]/16 bg-[#fbfaf7] py-3 pl-11 pr-11 text-[14px] text-ink placeholder:text-[#8b96a0] transition-all focus:border-[#1a4468] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#1a4468]/12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#626f7a] transition-colors hover:text-[#102c44]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#173e5e] to-[#0e283e] py-3.5 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(14,40,62,0.22)] transition-all duration-200 hover:from-[#1d4b70] hover:to-[#12324d] active:scale-[0.99] disabled:cursor-wait disabled:opacity-75"
              >
                <span>{loading ? 'Signing in…' : 'Sign In'}</span>
                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-[12px] text-ink-muted/80 lg:text-left">
          © {new Date().getFullYear()} JoysStay · Restricted Admin Access
        </p>
      </main>
    </div>
  )
}

