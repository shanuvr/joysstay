import { ChevronDown, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { formatGuestsSummary } from '../../utils/guests'
import { UserIcon } from './Icons'

const LIMITS = {
  adults: { min: 1, max: 10 },
  children: { min: 0, max: 6 },
}

function StepperRow({ label, hint, value, min, max, onChange }) {
  const canDec = value > min
  const canInc = value < max

  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1">
      <div className="min-w-0">
        <p className="text-[14px] font-semibold leading-tight text-[#142330]">
          {label}
        </p>
        <p className="mt-0.5 text-[12px] text-[#626f7a]">{hint}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={() => canDec && onChange(value - 1)}
          disabled={!canDec}
          aria-label={`Decrease ${label.toLowerCase()}`}
          className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#0e283e]/20 text-[#0e283e] transition-all ${canDec
              ? 'cursor-pointer hover:border-[#0e283e] hover:bg-[#0e283e]/6 active:scale-95'
              : 'cursor-not-allowed opacity-30'
            }`}
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>

        <span className="w-5 text-center text-[14px] font-bold text-[#142330] tabular-nums">
          {value}
        </span>

        <button
          type="button"
          onClick={() => canInc && onChange(value + 1)}
          disabled={!canInc}
          aria-label={`Increase ${label.toLowerCase()}`}
          className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#0e283e]/20 text-[#0e283e] transition-all ${canInc
              ? 'cursor-pointer hover:border-[#0e283e] hover:bg-[#0e283e]/6 active:scale-95'
              : 'cursor-not-allowed opacity-30'
            }`}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}

function PanelContent({ value, onChange, onClose }) {
  const update = (key, next) => onChange({ ...value, [key]: next })
  const isDefault = value.adults === 2 && value.children === 0

  return (
    <>
      <div className="divide-y divide-[#0e283e]/8">
        <StepperRow
          label="Adults"
          hint="Ages 13 or above"
          value={value.adults}
          min={LIMITS.adults.min}
          max={LIMITS.adults.max}
          onChange={(next) => update('adults', next)}
        />
        <StepperRow
          label="Children"
          hint="Ages 2 – 12"
          value={value.children}
          min={LIMITS.children.min}
          max={LIMITS.children.max}
          onChange={(next) => update('children', next)}
        />
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#0e283e]/8 pt-3">
        <button
          type="button"
          onClick={() => onChange({ adults: 2, children: 0 })}
          disabled={isDefault}
          className={`text-[12.5px] font-medium transition-colors ${isDefault
              ? 'cursor-default text-[#8b96a0]'
              : 'cursor-pointer text-[#1a4468] underline underline-offset-2 hover:text-[#0e283e]'
            }`}
        >
          Reset
        </button>

        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full bg-[#102c44] px-5 py-2 text-[12.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4468] active:scale-[0.98]"
        >
          Done
        </button>
      </div>
    </>
  )
}

export default function GuestsPopover({
  value,
  onChange,
  compact = false,
  variant = 'default',
  placement = 'top',
}) {
  const isField = variant === 'field'
  const isHero = variant === 'hero'
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (!open) return

    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }

    const onClickOutside = (e) => {
      if (compact) return
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    if (compact) {
      document.body.style.overflow = 'hidden'
    }

    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [open, compact])

  const summary = formatGuestsSummary(value, compact)

  return (
    <div ref={wrapperRef} className={compact ? 'relative shrink-0' : 'relative min-w-0'}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Select guests, currently ${formatGuestsSummary(value)}`}
        className={
          compact
              ? 'flex cursor-pointer items-center gap-1.5 px-2 text-left focus:outline-none'
              : isField
                ? 'group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#fbf9f5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a4468]/30 sm:rounded-none sm:px-2 sm:py-2'
                : isHero
                  ? 'group flex h-[62px] w-full cursor-pointer items-center gap-3 rounded-full pl-5 pr-5 text-left transition-colors hover:bg-[#f5f8fb] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a4468]/30'
                  : 'group flex w-full cursor-pointer items-center gap-2.5 rounded-full px-2.5 py-2 text-left transition-colors hover:bg-[#f2f6fa] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a4468]/30 sm:py-1.5 sm:pl-2.5 sm:pr-3'
        }
      >
        {isField ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3fa] text-[#1a4468]">
            <UserIcon className="h-4 w-4" />
          </span>
        ) : isHero ? (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef3f8] text-[#0c2a4a] transition-colors group-hover:bg-[#e3ecf5]">
            <UserIcon className="h-[18px] w-[18px]" />
          </span>
        ) : compact ? (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#eef3f8] text-[#0c2a4a]">
            <UserIcon className="h-[13px] w-[13px]" />
          </span>
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ebf2f8] text-[#174266] transition-colors group-hover:bg-[#dde9f5]">
            <UserIcon className="h-[17px] w-[17px]" />
          </span>
        )}
        <span
          className={
            compact
              ? 'whitespace-nowrap leading-[12px]'
              : 'flex min-w-0 flex-1 flex-col'
          }
        >
          <span
            className={
              compact
                ? 'block text-[8.5px] font-medium text-[#5a6c7e]'
                : isField
                  ? 'text-[9.5px] font-bold uppercase tracking-[0.1em] leading-tight text-ink-muted'
                  : isHero
                    ? 'text-[12.5px] font-medium leading-tight text-[#5a6c7e]'
                    : 'text-[9.5px] font-bold uppercase leading-tight tracking-[0.1em] text-[#5c7082]'
            }
          >
            Guests
          </span>
          <span
            className={
              compact
                ? 'block text-[9.5px] font-semibold text-[#08223d]'
                : isField
                  ? 'truncate text-[12px] font-semibold leading-snug text-ink'
                  : isHero
                    ? 'mt-0.5 truncate text-[16.5px] font-semibold leading-tight text-[#08223d]'
                    : 'truncate text-[13px] font-semibold leading-snug text-[#0e283e]'
            }
          >
            {summary}
          </span>
        </span>
        {!compact && (
          <ChevronDown
            className={`shrink-0 transition-transform duration-200 ${
              isHero
                ? 'h-[17px] w-[17px] text-[#0c2a4a]'
                : 'h-4 w-4 text-[#626f7a]'
            } ${open ? 'rotate-180 text-[#0e283e]' : ''}`}
          />
        )}
      </button>

      {/* Desktop Anchored Popover — opens cleanly ABOVE the booking bar */}
      {open && !compact && (
        <div
          role="dialog"
          aria-label="Select guests"
          className={`absolute z-[80] w-[290px] rounded-[20px] border border-[#0e283e]/10 bg-white p-4 shadow-[0_20px_55px_rgba(10,31,50,0.24)] ${
            placement === 'bottom'
              ? 'left-0 top-[calc(100%+10px)] sm:left-auto sm:right-0'
              : isHero
                ? 'bottom-[calc(100%+22px)] right-0'
                : 'bottom-[calc(100%+18px)] right-0'
          }`}
        >
          <PanelContent
            value={value}
            onChange={onChange}
            onClose={() => setOpen(false)}
          />
        </div>
      )}

      {/* Mobile Bottom-Sheet Portal (never clipped by hero scale or overflow) */}
      {open &&
        compact &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Select guests"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[120] flex items-end justify-center bg-[#091826]/55 backdrop-blur-[2px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] rounded-t-[26px] border-t border-[#0e283e]/10 bg-white px-5 pb-7 pt-4 shadow-[0_-18px_50px_rgba(9,24,38,0.28)]"
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#0e283e]/15" />
              <p className="mb-2 text-[15px] font-bold text-[#142330]">
                Select Guests
              </p>
              <PanelContent
                value={value}
                onChange={onChange}
                onClose={() => setOpen(false)}
              />
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
