import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  CalendarDays,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tv,
  Utensils,
  Wifi,
  Wind,
  X,
} from 'lucide-react'
import { useBooking } from '../context/booking-context'
import { ROOMS } from '../data/rooms'
import GuestsPopover from '../components/hero/GuestsPopover'
import Footer from '../components/sections/Footer'
import { DotGrid, LeafWatermark } from '../components/shared/PageDecor'
import {
  computePricing,
  formatINR,
  getNights,
  getRoomCapacity,
  todayISO,
} from '../utils/booking'

const AMENITY_ICONS = [
  { test: /wi-fi/i, Icon: Wifi },
  { test: /parking/i, Icon: Car },
  { test: /\bac\b|fan/i, Icon: Wind },
  { test: /meal|breakfast|tea|coffee/i, Icon: Utensils },
  { test: /bath|hot water/i, Icon: Bath },
  { test: /housekeeping|linen|comfortable/i, Icon: Sparkles },
  { test: /tv/i, Icon: Tv },
  { test: /view|sit-out|living/i, Icon: Eye },
  { test: /safe|secure|support/i, Icon: ShieldCheck },
]

function getAmenityIcon(label) {
  const match = AMENITY_ICONS.find(({ test }) => test.test(label))
  return match ? match.Icon : Check
}

function initialGuests(searchParams) {
  return {
    adults: Math.min(
      10,
      Math.max(1, Number(searchParams.get('adults')) || 2),
    ),
    children: Math.min(
      6,
      Math.max(0, Number(searchParams.get('children')) || 0),
    ),
  }
}

const PRICE_MIN = 1500
const PRICE_MAX = Math.max(
  3000,
  Math.ceil(Math.max(...ROOMS.map((room) => room.price)) / 500) * 500,
)

function FiltersPanel({
  bedFilter,
  onBedChange,
  maxPrice,
  onMaxPriceChange,
  hasFilters,
  onReset,
}) {
  const bedCounts = {
    All: ROOMS.length,
    King: ROOMS.filter((room) => /king/i.test(room.bed)).length,
    Queen: ROOMS.filter((room) => /queen/i.test(room.bed)).length,
  }
  const priceLabel =
    maxPrice >= PRICE_MAX
      ? 'Any price'
      : `Up to ${formatINR(maxPrice)}`

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#0e283e]/10 bg-white shadow-[0_12px_30px_rgba(14,40,62,0.06)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#0e283e]/8 bg-gradient-to-r from-[#f7f3ec] to-white px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#102c44] text-[#e8ce9c] shadow-sm">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[12.5px] font-bold leading-tight text-ink">Filters</p>
            <p className="text-[9.5px] text-ink-muted">Refine your stay</p>
          </div>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#1a4468]/20 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1a4468] transition-colors hover:border-[#1a4468]/45 hover:bg-[#edf3fa]"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            Reset
          </button>
        )}
      </div>

      <div className="p-3.5">
        {/* Bed Type */}
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
              Bed Type
            </p>
            <BedDouble className="h-3.5 w-3.5 text-[#1a4468]/70" />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {['All', 'King', 'Queen'].map((type) => {
              const active = bedFilter === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onBedChange(type)}
                  className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10.5px] font-semibold transition-all active:scale-[0.98] ${
                    active
                      ? 'bg-[#102c44] text-white shadow-[0_6px_14px_rgba(16,44,68,0.22)]'
                      : 'border border-[#0e283e]/10 bg-[#fbfaf7] text-ink-muted hover:border-[#0e283e]/25 hover:text-ink'
                  }`}
                >
                  <span className="whitespace-nowrap">
                    {type === 'All' ? 'All Beds' : type}
                  </span>
                  <span
                    className={`text-[8.5px] font-medium ${
                      active ? 'text-white/65' : 'text-ink-muted/70'
                    }`}
                  >
                    {bedCounts[type]} rooms
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Price slider */}
        <div className="mt-3.5 border-t border-[#0e283e]/8 pt-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">
              Price per Night
            </p>
            <span className="rounded-full bg-[#edf3fa] px-2 py-0.5 text-[10px] font-bold text-[#1a4468] tabular-nums">
              {priceLabel}
            </span>
          </div>
          <div className="mt-2.5 px-0.5">
            <input
              type="range"
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={25}
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(Number(event.target.value))}
              aria-label="Maximum price per night"
              className="price-range h-1.5 w-full cursor-pointer rounded-full"
              style={{
                background: `linear-gradient(to right, #1a4468 0%, #1a4468 ${
                  ((maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100
                }%, rgba(14,40,62,0.12) ${
                  ((maxPrice - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100
                }%, rgba(14,40,62,0.12) 100%)`,
              }}
            />
            <div className="mt-1.5 flex items-center justify-between text-[9.5px] font-medium text-ink-muted/80">
              <span>{formatINR(PRICE_MIN)}</span>
              <span>{formatINR(PRICE_MAX)}+</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const COMMON_AMENITY_LABELS = {
  'Free Wi-Fi': 'Free Wi-Fi',
  'Individual air conditioning': 'Air conditioning',
  'Free parking': 'Parking',
  'Private bathroom with shower': 'Hot shower',
  'Free bottled water': 'Bottled water',
  'Electric kettle': 'Kettle',
}

const COMMON_FEATURE_ORDER = [
  'Free Wi-Fi',
  'Individual air conditioning',
  'Free parking',
  'Private bathroom with shower',
  'Free bottled water',
  'Electric kettle',
]

const COMMON_AMENITIES = ROOMS.reduce(
  (common, room) => common.filter((item) => room.amenities.includes(item)),
  ROOMS[0]?.amenities ?? [],
)

const ORDERED_COMMON_AMENITIES = [
  ...COMMON_FEATURE_ORDER.filter((item) => COMMON_AMENITIES.includes(item)),
  ...COMMON_AMENITIES.filter((item) => !COMMON_FEATURE_ORDER.includes(item)),
]

function CommonFeaturesCard() {
  return (
    <div className="rounded-[20px] border border-[#0e283e]/10 bg-white p-3.5 shadow-[0_12px_30px_rgba(14,40,62,0.06)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f7f3ec] text-[#a8843f]">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[13.5px] font-bold leading-tight text-ink">
            Included in every room
          </p>
          <p className="text-[11px] text-ink-muted">Common amenities</p>
        </div>
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {ORDERED_COMMON_AMENITIES.map((item) => {
          const Icon = getAmenityIcon(item)
          return (
            <span
              key={item}
              className="flex items-center gap-1.5 rounded-lg bg-[#fbfaf7] px-2 py-1.5 text-[11.5px] font-medium leading-tight text-ink/85"
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-[#1a4468]" strokeWidth={1.8} />
              <span className="truncate">
                {COMMON_AMENITY_LABELS[item] ?? item}
              </span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

function RoomListing({ room, guests, nights, onBook }) {
  const [activePhoto, setActivePhoto] = useState(0)
  const [saved, setSaved] = useState(false)

  const photos =
    room.gallery && room.gallery.length > 0
      ? room.gallery
      : [{ src: room.image, alt: room.alt }]
  const totalGuests = guests.adults + guests.children
  const capacity = getRoomCapacity(room)
  const tooSmall = totalGuests > capacity
  const pricing = nights > 0 ? computePricing(room, nights) : null
  const discount =
    room.originalPrice && room.originalPrice > room.price
      ? Math.round((1 - room.price / room.originalPrice) * 100)
      : 0
  const bedLabel = room.bed.replace(/^1\s+/, '')

  const commonNotes = ROOMS.reduce(
    (common, item) => common.filter((note) => item.goodToKnow.includes(note)),
    ROOMS[0]?.goodToKnow ?? [],
  )
  const roomHighlights = [
    ...room.amenities.filter(
      (item) =>
        !COMMON_AMENITIES.includes(item) &&
        item.toLowerCase() !== room.bed.toLowerCase(),
    ),
    ...room.goodToKnow.filter((note) => !commonNotes.includes(note)),
  ].slice(0, 2)

  const goToPhoto = (step) => {
    setActivePhoto((current) => (current + step + photos.length) % photos.length)
  }

  const quickChips = [
    { Icon: Wifi, label: 'WiFi' },
    { Icon: Wind, label: 'AC' },
    { Icon: Car, label: 'Parking' },
    { Icon: BedDouble, label: bedLabel },
    { Icon: Bath, label: 'Bathroom' },
  ]

  return (
    <article
      id={`room-${room.id}`}
      className="group relative scroll-mt-24 overflow-hidden rounded-[20px] border border-[#0e283e]/10 bg-white shadow-[0_8px_24px_rgba(14,40,62,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1a4468]/25 hover:shadow-[0_14px_34px_rgba(14,40,62,0.1)]"
    >
      <div className="flex flex-row items-stretch">
        {/* Zone 1: Photo */}
        <div className="relative w-[112px] shrink-0 overflow-hidden bg-cream-soft sm:w-[158px] md:min-h-[186px] md:w-[204px] lg:w-[220px]">
          {photos.map((photo, index) => (
            <img
              key={`${photo.src}-${index}`}
              src={photo.src}
              alt={photo.alt}
              loading={index === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                index === activePhoto
                  ? 'scale-100 opacity-100 group-hover:scale-[1.04]'
                  : 'opacity-0'
              }`}
            />
          ))}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071827]/45 via-transparent to-black/10" />

          {room.badge && (
            <span className="absolute left-1.5 top-1.5 inline-flex max-w-[calc(100%-40px)] items-center gap-0.5 rounded-full bg-[#e8ce9c] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.04em] text-[#0e283e] shadow-sm sm:left-2 sm:top-2 sm:gap-1 sm:px-2 sm:py-0.5 sm:text-[9px]">
              <Star className="h-2 w-2 shrink-0 fill-[#0e283e] text-[#0e283e] sm:h-2.5 sm:w-2.5" />
              <span className="truncate">{room.badge}</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => setSaved((prev) => !prev)}
            aria-label={saved ? `Remove ${room.name} from saved` : `Save ${room.name}`}
            aria-pressed={saved}
            className={`absolute right-1.5 top-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full shadow-md backdrop-blur-sm transition-all active:scale-95 sm:right-2 sm:top-2 sm:h-7 sm:w-7 ${
              saved
                ? 'bg-[#0e283e] text-[#e8ce9c]'
                : 'bg-white/92 text-[#525f6b] hover:bg-white hover:text-[#0e283e]'
            }`}
          >
            <Heart className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${saved ? 'fill-[#e8ce9c]' : ''}`} strokeWidth={1.9} />
          </button>

          <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[9px] font-semibold text-white tabular-nums backdrop-blur-sm sm:bottom-2 sm:left-2 sm:text-[10px]">
            {activePhoto + 1}/{photos.length}
          </span>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goToPhoto(-1)}
                aria-label={`Previous photo of ${room.name}`}
                className="absolute left-1 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-sm transition hover:bg-white active:scale-95 sm:left-1.5 sm:h-7 sm:w-7 md:opacity-0 md:group-hover:opacity-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goToPhoto(1)}
                aria-label={`Next photo of ${room.name}`}
                className="absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur-sm transition hover:bg-white active:scale-95 sm:right-1.5 sm:h-7 sm:w-7 md:opacity-0 md:group-hover:opacity-100"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>

        {/* Zone 2: Compact room details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between p-2.5 sm:p-3.5 md:p-4">
          <div>
            <h2 className="truncate text-[14px] font-bold leading-snug tracking-[-0.015em] text-ink sm:text-[17px] md:text-[18px]">
              {room.name}
            </h2>

            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 sm:mt-1 sm:gap-2">
              <span className="inline-flex items-center gap-0.5 text-[#d4a44d]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-2 w-2 fill-[#d4a44d] sm:h-2.5 sm:w-2.5" />
                ))}
              </span>
              <span className="hidden truncate text-[11px] font-medium text-[#8f7443] sm:inline">
                {room.tagline}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] sm:mt-1.5 sm:text-[11px]">
              <span className="truncate font-medium text-ink-muted">
                {[room.guests ? `Max ${room.guests}` : null, room.size]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {room.view && (
                <>
                  <span className="hidden text-ink-muted/50 md:inline">·</span>
                  <span className="hidden truncate text-ink-muted md:inline">{room.view}</span>
                </>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:mt-2 sm:gap-1.5">
              {quickChips.map(({ Icon, label }, idx) => {
                const visibility =
                  idx >= 4
                    ? 'hidden md:inline-flex'
                    : idx >= 3
                      ? 'hidden sm:inline-flex'
                      : 'inline-flex'
                return (
                  <span
                    key={label}
                    className={`${visibility} items-center gap-1 rounded-md border border-[#0e283e]/10 bg-[#faf8f4] px-1.5 py-0.5 text-[9px] font-medium text-ink/80 sm:px-2 sm:text-[10px]`}
                  >
                    <Icon className="h-2.5 w-2.5 text-[#1a4468] sm:h-3 sm:w-3" strokeWidth={1.8} />
                    {label}
                  </span>
                )
              })}
            </div>

            {roomHighlights.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:mt-2 sm:gap-1.5">
                {roomHighlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex max-w-full items-center gap-1 rounded-md bg-[#f7f3ec] px-1.5 py-0.5 text-[9px] font-semibold text-[#7a5c1e] sm:px-2 sm:text-[10px]"
                  >
                    <Sparkles className="h-2.5 w-2.5 shrink-0 text-[#a8843f] sm:h-3 sm:w-3" />
                    <span className="truncate">{item}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Mobile price + CTA */}
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#0e283e]/10 pt-2 md:hidden">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <p className="text-[14px] font-bold leading-none text-[#1a4468] tabular-nums sm:text-[16px]">
                  {formatINR(room.price)}
                  <span className="ml-0.5 text-[9px] font-medium text-ink-muted sm:text-[10px]">
                    /night
                  </span>
                </p>
                {discount > 0 && (
                  <span className="text-[9px] font-medium text-ink-muted/70 line-through tabular-nums">
                    {formatINR(room.originalPrice)}
                  </span>
                )}
              </div>
              {tooSmall ? (
                <p className="mt-0.5 text-[9px] font-semibold text-[#b54708]">
                  Max {capacity} guests
                </p>
              ) : pricing ? (
                <p className="mt-1 inline-flex items-baseline gap-1 rounded-md bg-[#edf3fa] px-1.5 py-0.5 text-[10px] font-bold text-[#0e283e] tabular-nums">
                  <span className="text-[8.5px] font-semibold text-[#1a4468]/70">
                    {nights} {nights === 1 ? 'night' : 'nights'} total
                  </span>
                  {formatINR(pricing.total)}
                </p>
              ) : (
                <p className="mt-0.5 text-[9px] text-ink-muted">+12% GST</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onBook(room)}
              className="group inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#173e5e] to-[#0e283e] px-3 py-1.5 text-[10px] font-semibold whitespace-nowrap text-white shadow-sm transition-all hover:from-[#1d4b70] hover:to-[#12324d] active:scale-[0.98] sm:px-4 sm:py-2 sm:text-[11px]"
            >
              <span>Book</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Zone 3: Price & CTA column (md+) */}
        <div className="hidden bg-gradient-to-b from-[#fbf9f5] to-white md:flex md:w-[184px] md:shrink-0 md:flex-col md:items-stretch md:justify-between md:border-l md:border-[#0e283e]/10 md:p-3.5 lg:w-[196px]">
          <div className="w-full text-right">
            {discount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e8ce9c]/45 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-[#7a5c1e]">
                Save {discount}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#edf3fa] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-[#1a4468]">
                Best rate
              </span>
            )}
            {discount > 0 && (
              <p className="mt-1 text-[10px] font-medium text-ink-muted/75 line-through tabular-nums">
                {formatINR(room.originalPrice)}
              </p>
            )}
            <p className="mt-0.5 text-[20px] font-bold leading-none text-[#1a4468] tabular-nums">
              {formatINR(room.price)}
              <span className="ml-1 text-[10px] font-medium text-ink-muted">
                / night
              </span>
            </p>
            <p className="mt-1 text-[9.5px] font-medium text-ink-muted">
              + 12% GST · per night
            </p>
            <div className="mt-2 rounded-lg border border-[#1a4468]/12 bg-gradient-to-br from-[#edf3fa] to-[#f7f3ec] px-2 py-1.5 text-right">
              {tooSmall ? (
                <p className="text-[10px] font-semibold leading-snug text-[#b54708]">
                  Max {capacity} {capacity === 1 ? 'guest' : 'guests'}
                </p>
              ) : pricing ? (
                <>
                  <p className="text-[7.5px] font-bold uppercase leading-tight tracking-[0.08em] text-[#1a4468]/75">
                    {nights} {nights === 1 ? 'night' : 'nights'} total
                  </p>
                  <p className="text-[13.5px] font-extrabold leading-tight text-[#0e283e] tabular-nums">
                    {formatINR(pricing.total)}
                  </p>
                  <p className="text-[7px] font-medium leading-tight text-ink-muted">
                    incl. 12% GST
                  </p>
                </>
              ) : (
                <p className="text-[9px] leading-snug text-ink-muted/85">
                  Select dates for total
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBook(room)}
            className="group inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#173e5e] to-[#0e283e] px-3 py-2 text-[11px] font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_rgba(14,40,62,0.2)] transition-all duration-200 hover:from-[#1d4b70] hover:to-[#12324d] active:scale-[0.98]"
          >
            <span>Book Room</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  )
}

export default function RoomsPage() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { openBooking } = useBooking()

  const [checkIn, setCheckIn] = useState(
    () => searchParams.get('checkIn') || '',
  )
  const [checkOut, setCheckOut] = useState(
    () => searchParams.get('checkOut') || '',
  )
  const [guests, setGuests] = useState(() => initialGuests(searchParams))
  const [bedFilter, setBedFilter] = useState('All')
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const nights = getNights(checkIn, checkOut)

  const filteredRooms = ROOMS.filter((room) => {
    if (bedFilter !== 'All' && !room.bed.toLowerCase().includes(bedFilter.toLowerCase())) {
      return false
    }
    if (maxPrice < PRICE_MAX && room.price > maxPrice) return false
    return true
  })

  const hasFilters = bedFilter !== 'All' || maxPrice < PRICE_MAX
  const activeFilterCount =
    (bedFilter !== 'All' ? 1 : 0) + (maxPrice < PRICE_MAX ? 1 : 0)
  const resetFilters = () => {
    setBedFilter('All')
    setMaxPrice(PRICE_MAX)
  }

  useEffect(() => {
    if (!mobileFiltersOpen) return undefined
    const previousOverflow = document.body.style.overflow
    const onKey = (event) => {
      if (event.key === 'Escape') setMobileFiltersOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileFiltersOpen])

  useEffect(() => {
    const params = new URLSearchParams()
    if (checkIn) params.set('checkIn', checkIn)
    if (checkOut) params.set('checkOut', checkOut)
    params.set('adults', String(guests.adults))
    if (guests.children > 0) params.set('children', String(guests.children))
    const query = params.toString()
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    window.history.replaceState(window.history.state, '', url)
  }, [checkIn, checkOut, guests])

  useEffect(() => {
    if (!location.hash) return undefined
    const id = location.hash.slice(1)
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  const handleCheckInChange = (value) => {
    setCheckIn(value)
    if (checkOut && value && checkOut <= value) setCheckOut('')
  }

  const handleBook = (room) => {
    openBooking({
      roomId: room.id,
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      guests: { ...guests },
    })
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="sticky top-0 z-40 border-b border-[#0e283e]/8 bg-cream/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1536px] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-10 xl:px-14">
          <Link to="/" className="flex items-center">
            <img
              src="/pictures/joysstay-logo-blue.png"
              alt="JoysStay — Comfort Stay Always"
              className="h-9 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href="tel:+918078882254"
              className="hidden items-center gap-2 text-[13px] font-medium text-ink-muted transition-colors hover:text-forest lg:inline-flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0e283e]/12 bg-white text-forest">
                <ShieldCheck className="h-4 w-4" />
              </span>
              +91 80788 82254
            </a>
            <Link
              to="/find-booking"
              className="hidden rounded-full border border-[#0e283e]/15 bg-white px-4 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:border-forest hover:text-forest sm:inline-flex"
            >
              Find My Booking
            </Link>
            <Link
              to="/#contact"
              className="hidden rounded-full border border-[#0e283e]/15 bg-white px-4 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:border-forest hover:text-forest sm:inline-flex"
            >
              Contact Us
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0e283e]/15 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + stay search */}
        <section className="relative w-full overflow-x-clip pb-4 pt-5 sm:pb-5 sm:pt-6">
          <DotGrid className="absolute left-3 top-6 w-[56px] text-[#c9a35f]/30 sm:left-6 sm:w-[70px] lg:left-8 lg:w-[80px]" />
          <LeafWatermark className="absolute right-2 top-4 w-[80px] rotate-12 text-[#0e283e]/[0.1] sm:w-[100px] lg:right-[3%] lg:w-[120px]" />

          <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
              <div className="min-w-0 lg:max-w-[430px] xl:max-w-[500px]">
                <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a8843f]">
                  <span className="h-px w-5 bg-[#c9a35f]/70" />
                  Rooms &amp; Suites
                </p>
                <h1 className="mt-2 font-display text-[27px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[33px] lg:text-[36px]">
                  Find your room.
                </h1>
              </div>

              <div className="w-full shrink-0 lg:w-[56%] lg:max-w-[620px]">
                <div className="moving-border-bar rounded-[22px] bg-white p-1.5 shadow-[0_14px_36px_rgba(14,40,62,0.08)]">
                  <div className="grid grid-cols-1 divide-y divide-[#0e283e]/8 sm:grid-cols-[1fr_1fr_1.05fr] sm:divide-x sm:divide-y-0">
                    <label className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#fbf9f5] sm:rounded-none sm:px-2 sm:py-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3fa] text-[#1a4468]">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-[9.5px] font-bold uppercase leading-tight tracking-[0.1em] text-ink-muted">
                          Check In
                        </span>
                        <input
                          type="date"
                          value={checkIn}
                          min={todayISO()}
                          onChange={(event) =>
                            handleCheckInChange(event.target.value)
                          }
                          aria-label="Check In date"
                          className="w-full min-w-0 bg-transparent text-[12px] font-semibold text-ink outline-none [color-scheme:light]"
                        />
                      </span>
                    </label>

                    <label className="group flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#fbf9f5] sm:rounded-none sm:px-2 sm:py-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3fa] text-[#1a4468]">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-[9.5px] font-bold uppercase leading-tight tracking-[0.1em] text-ink-muted">
                          Check Out
                        </span>
                        <input
                          type="date"
                          value={checkOut}
                          min={checkIn || todayISO()}
                          onChange={(event) => setCheckOut(event.target.value)}
                          aria-label="Check Out date"
                          className="w-full min-w-0 bg-transparent text-[12px] font-semibold text-ink outline-none [color-scheme:light]"
                        />
                      </span>
                    </label>

                    <div className="flex items-center px-3 py-2.5 sm:px-2 sm:py-2">
                      <GuestsPopover
                        value={guests}
                        onChange={setGuests}
                        variant="field"
                        placement="bottom"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Room list */}
        <section className="relative w-full overflow-x-clip pb-10 sm:pb-12 lg:pb-14">
          <div className="mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-10 xl:px-14">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                  Our Stay
                </p>
                <h2 className="mt-1.5 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[32px]">
                  Choose your room
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0e283e]/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-muted">
                  <BedDouble className="h-3.5 w-3.5 text-forest/75" />
                  {filteredRooms.length} of {ROOMS.length} room types
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#102c44] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4468] lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e8ce9c] px-1 text-[9px] font-bold text-[#0e283e]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {hasFilters && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Active filters
                </span>
                {bedFilter !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setBedFilter('All')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#1a4468]/20 bg-[#edf3fa] px-2.5 py-1 text-[10.5px] font-semibold text-[#1a4468] transition-colors hover:border-[#1a4468]/40"
                  >
                    {bedFilter} Bed
                    <X className="h-3 w-3" />
                  </button>
                )}
                {maxPrice < PRICE_MAX && (
                  <button
                    type="button"
                    onClick={() => setMaxPrice(PRICE_MAX)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#1a4468]/20 bg-[#edf3fa] px-2.5 py-1 text-[10.5px] font-semibold text-[#1a4468] transition-colors hover:border-[#1a4468]/40"
                  >
                    Up to {formatINR(maxPrice)}
                    <X className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-semibold text-ink-muted underline underline-offset-2 hover:text-ink"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* 2-Column Layout: Sticky Left Filter Sidebar + Narrower Room Cards */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_1fr] xl:grid-cols-[276px_1fr] xl:gap-7">
              {/* Left Sidebar (sticky on desktop, sized cleanly to fit without separate scroll) */}
              <aside className="hidden space-y-3 lg:sticky lg:top-[76px] lg:block">
                <FiltersPanel
                  bedFilter={bedFilter}
                  onBedChange={setBedFilter}
                  maxPrice={maxPrice}
                  onMaxPriceChange={setMaxPrice}
                  hasFilters={hasFilters}
                  onReset={resetFilters}
                />

                <CommonFeaturesCard />

                {/* Compact Property Highlights Card */}
                <div className="rounded-[20px] border border-[#0e283e]/10 bg-gradient-to-br from-[#173e5e] to-[#0e283e] p-3.5 text-white shadow-[0_12px_28px_rgba(10,31,50,0.16)]">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#e8ce9c]">
                    Why JoysStay
                  </p>
                  <p className="mt-1 font-display text-[16.5px] font-medium leading-snug">
                    Patturaikkal, Thrissur
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-[11px] text-white/85">
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#e8ce9c]" />
                      <span>Pay at check-in · No card needed</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#e8ce9c]" />
                      <span>Check-in 2 PM · Check-out 11 AM</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#e8ce9c]" />
                      <span>Near Poonkunnam Station</span>
                    </li>
                  </ul>
                  <a
                    href="tel:+918078882254"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e8ce9c] px-4 py-1.5 text-[11.5px] font-semibold text-[#0e283e] transition-colors hover:bg-[#f2deb6]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>+91 80788 82254</span>
                  </a>
                </div>
              </aside>

              {/* Right Column: Room Cards List */}
              <div className="min-w-0 space-y-4 sm:space-y-5">
                {filteredRooms.length > 0 ? (
                  filteredRooms.map((room) => (
                    <RoomListing
                      key={room.id}
                      room={room}
                      guests={guests}
                      nights={nights}
                      onBook={handleBook}
                    />
                  ))
                ) : (
                  <div className="rounded-[20px] border border-dashed border-[#0e283e]/20 bg-white px-6 py-12 text-center">
                    <p className="font-display text-[20px] font-semibold text-ink">
                      No rooms match your filters
                    </p>
                    <p className="mt-1.5 text-[13px] text-ink-muted">
                      Try clearing a filter to see all {ROOMS.length} room types.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 cursor-pointer rounded-full bg-[#102c44] px-5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1a4468]"
                    >
                      Show All Rooms
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-[22px] border border-[#0e283e]/8 bg-white px-5 py-4 text-center shadow-[0_10px_28px_rgba(14,40,62,0.05)] sm:flex-row sm:text-left">
              <div>
                <p className="text-[13px] font-semibold text-ink">
                  Not sure which room suits your group?
                </p>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  Call our front desk and we will help you pick the right stay.
                </p>
              </div>
              <a
                href="tel:+918078882254"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-forest/70 px-5 py-2.5 text-[12.5px] font-semibold text-ink transition-all hover:bg-forest hover:text-white"
              >
                Call +91 80788 82254
              </a>
            </div>
          </div>
        </section>
      </main>

      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter rooms"
          className="fixed inset-0 z-[100] flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 cursor-default bg-[#071827]/55 backdrop-blur-sm"
          />
          <div className="relative ml-auto flex h-full w-[90vw] max-w-[350px] flex-col overflow-y-auto bg-cream p-4 shadow-[-18px_0_50px_rgba(4,16,28,0.25)]">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-[20px] font-semibold text-ink">
                Filter rooms
              </p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/12 bg-white text-ink-muted shadow-sm transition-colors hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <FiltersPanel
              bedFilter={bedFilter}
              onBedChange={setBedFilter}
              maxPrice={maxPrice}
              onMaxPriceChange={setMaxPrice}
              hasFilters={hasFilters}
              onReset={resetFilters}
            />
            <div className="mt-3">
              <CommonFeaturesCard />
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-4 w-full shrink-0 cursor-pointer rounded-full bg-[#102c44] px-5 py-3 text-[13px] font-semibold text-white shadow-[0_10px_24px_rgba(14,40,62,0.2)] transition-colors hover:bg-[#1a4468]"
            >
              Show {filteredRooms.length}{' '}
              {filteredRooms.length === 1 ? 'room' : 'rooms'}
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
