import {
  Ban,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Pencil,
  Plus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { JoysStayLogo } from '../components/hero/Icons'
import { ADMIN_ROOMS } from '../data/adminRooms'
import { ROOMS } from '../data/rooms'
import {
  formatDisplayDate,
  formatINR,
  getNights,
  parseISODate,
  todayISO,
} from '../utils/booking'
import { LobbyIllustration } from './BookingsWorkspace'
import RoomEditModal from './RoomEditModal'

function createInitialRooms() {
  return ADMIN_ROOMS.map((unit) => {
    const type = ROOMS.find((item) => item.id === unit.roomTypeId) || {}
    return {
      ...type,
      ...unit,
      roomTypeId: unit.roomTypeId,
      roomTypeName: type.name || unit.roomTypeName,
    }
  })
}

const ROOM_STATUS = {
  ENABLED: 'enabled',
  DISABLED: 'disabled',
}

const EMPTY_STATUSES = {}

const STATUS_META = {
  [ROOM_STATUS.ENABLED]: {
    label: 'Enabled',
    tone: 'available',
    border: 'border-[#9fd0b3]',
    background:
      'bg-gradient-to-b from-[#f7fdf9] via-[#eff9f2] to-[#e4f3e9]',
    shadow: 'shadow-[0_8px_20px_rgba(47,125,91,0.11)]',
    glow: 'bg-[#2e7d5b]/20',
    watermark: 'text-[#0e283e]',
    pill: 'border-[#b9dfc7] bg-[#eaf7ee] text-[#1f6b48]',
    dot: 'bg-[#2e7d5b]',
    selected: 'bg-[#2e7d5b] text-white shadow-sm',
  },
  [ROOM_STATUS.DISABLED]: {
    label: 'Disabled',
    tone: 'disabled',
    border: 'border-[#c7d0d9]',
    background:
      'bg-gradient-to-b from-[#fafbfc] via-[#f4f6f8] to-[#e9edf1]',
    shadow: 'shadow-[0_8px_20px_rgba(71,84,103,0.08)]',
    glow: 'bg-[#667085]/15',
    watermark: 'text-[#475467]',
    pill: 'border-[#d3dbe2] bg-[#eef1f4] text-[#475467]',
    dot: 'bg-[#667085]',
    selected: 'bg-[#475467] text-white shadow-sm',
  },
}

const STATUS_CONTROLS = [
  {
    value: ROOM_STATUS.ENABLED,
    label: 'Enable',
    ariaLabel: 'Enable room',
    Icon: CheckCircle2,
  },
  {
    value: ROOM_STATUS.DISABLED,
    label: 'Disable',
    ariaLabel: 'Disable room',
    Icon: Ban,
  },
]

function pad(value) {
  return String(value).padStart(2, '0')
}

function addDays(iso, days) {
  const date = parseISODate(iso)
  if (!date) return iso
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function DateBox({ id, label, value, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex h-9 items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-2 transition focus-within:border-[#1a4468] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1a4468]/10"
    >
      <CalendarDays className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
      <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-muted">
        {label}
      </span>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-[104px] bg-transparent text-[11.5px] font-semibold text-ink outline-none [color-scheme:light]"
      />
    </label>
  )
}

function RoomControlCard({ room, status, onChange, onEdit }) {
  const meta = STATUS_META[status] || STATUS_META[ROOM_STATUS.ENABLED]

  return (
    <div
      className={`group relative flex min-h-[132px] w-full flex-col overflow-hidden rounded-[14px] border-2 p-1.5 text-left transition-colors duration-200 sm:p-2 ${meta.border} ${meta.background} ${meta.shadow}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl ${meta.glow}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-1 top-4 font-display text-[40px] font-semibold leading-none opacity-[0.07] ${meta.watermark}`}
      >
        {room.number}
      </span>

      <div className="relative flex items-center justify-between gap-1 sm:gap-2">
        <div className="flex items-baseline gap-1 sm:gap-1.5">
          <p className="hidden text-[8.5px] font-bold uppercase tracking-[0.16em] text-ink-muted sm:block">
            Room
          </p>
          <p className="font-display text-[16px] font-semibold leading-none text-ink sm:text-[19px]">
            {room.number}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit?.(room)}
            aria-label={`Edit room ${room.number}`}
            title={`Edit ${room.number} details`}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/10 bg-white/85 text-ink-muted shadow-sm transition hover:border-[#1a4468]/35 hover:bg-white hover:text-[#1a4468] sm:h-7 sm:w-7"
          >
            <Pencil className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </button>
          <span
            className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.06em] sm:gap-1 sm:px-2 sm:text-[8.5px] sm:tracking-[0.1em] ${meta.pill}`}
          >
            <span className={`h-1 w-1 rounded-full sm:h-1.5 sm:w-1.5 ${meta.dot}`} />
            {meta.label}
          </span>
        </div>
      </div>

      <div className="relative mt-1 flex flex-1 items-center gap-1.5 sm:gap-2">
        <div className="w-[36%] max-w-[60px] shrink-0 overflow-hidden rounded-lg border border-black/5 bg-white sm:w-[38%] sm:max-w-[84px]">
          {room.image ? (
            <img
              src={room.image}
              alt={room.alt || `${room.roomTypeName} ${room.number}`}
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#eef3f8] text-[#1a4468]">
              <BedDouble className="h-4 w-4" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10.5px] font-bold leading-tight text-ink sm:text-[11.5px]">
            {room.roomTypeName}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[8.5px] text-ink-muted sm:text-[9.5px]">
            <BedDouble className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
            <span className="truncate">
              {room.bed} · {room.guests}
            </span>
          </p>
          <p className="mt-1 text-[9.5px] font-bold text-forest tabular-nums sm:text-[10.5px]">
            {formatINR(room.price)}
            <span className="hidden text-[8.5px] font-medium text-ink-muted sm:inline">
              {' '}
              / night
            </span>
          </p>
        </div>
      </div>

      <div className="relative mt-1 rounded-lg border border-black/5 bg-white/75 p-1">
        <div
          role="group"
          aria-label={`Room ${room.number} status`}
          className="grid grid-cols-2 gap-1"
        >
          {STATUS_CONTROLS.map(({ value, label, ariaLabel, Icon }) => {
            const active = status === value
            const targetMeta = STATUS_META[value]
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChange(value)}
                aria-label={`${ariaLabel} ${room.number}`}
                aria-pressed={active}
                title={`${ariaLabel} ${room.number}`}
                className={`flex cursor-pointer items-center justify-center gap-0.5 rounded-md px-1 py-1.5 text-[7.5px] font-bold uppercase tracking-[0.02em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e283e]/30 sm:gap-1 sm:px-1.5 sm:text-[8.5px] sm:tracking-[0.06em] ${
                  active
                    ? targetMeta.selected
                    : 'text-ink-muted hover:bg-[#f4efe6] hover:text-ink'
                }`}
              >
                <Icon className="hidden h-3 w-3 shrink-0 sm:block" />
                {label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function LobbyBlock() {
  return (
    <div className="flex h-full min-h-[132px] flex-col justify-between rounded-[14px] border border-[#0e283e]/10 bg-gradient-to-b from-[#f6f1e8] via-[#f2ece2] to-[#e9e1d4] p-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-[#0e283e]/10 bg-white/80 px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Common area
        </span>
        <span className="text-[8.5px] font-medium text-ink-muted">
          Entrance
        </span>
      </div>

      <div className="flex flex-1 items-center gap-2 py-1">
        <div className="w-[43%] max-w-[96px] shrink-0">
          <LobbyIllustration />
        </div>
        <div className="min-w-0">
          <p className="text-[11.5px] font-bold leading-snug text-ink">
            Main Entrance &amp; Lounge
          </p>
          <p className="mt-0.5 text-[9.5px] leading-snug text-ink-muted">
            Reception · Check-in desk
          </p>
        </div>
      </div>
    </div>
  )
}

function RoomGrid({ rooms, statuses, onChange, onEdit, includeLobby }) {
  return (
    <div className="rounded-[16px] border border-white/10 bg-[#f8f4ec] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5 sm:gap-2 xl:grid-cols-3">
        {rooms.map((room) => (
          <RoomControlCard
            key={room.id}
            room={room}
            status={statuses[room.id] || ROOM_STATUS.ENABLED}
            onChange={(nextStatus) => onChange(room.id, nextStatus)}
            onEdit={onEdit}
          />
        ))}
        {includeLobby && <LobbyBlock />}
      </div>
    </div>
  )
}

function CountPill({ label, count, classes, dot }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9.5px] font-semibold ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {count} {label}
    </span>
  )
}

export default function RoomsWorkspace() {
  const [fromDate, setFromDate] = useState(() => todayISO())
  const [toDate, setToDate] = useState(() => todayISO())
  const [statusesByRange, setStatusesByRange] = useState({})
  const [roomRecords, setRoomRecords] = useState(createInitialRooms)
  const [editingRoomId, setEditingRoomId] = useState(null)
  const [newRoomDraft, setNewRoomDraft] = useState(null)
  const rangeKey = `${fromDate}:${toDate}`
  const rangeStatuses = statusesByRange[rangeKey] || EMPTY_STATUSES

  const handleFromChange = (value) => {
    if (!value) return
    setFromDate(value)
    setToDate((current) => (current && current < value ? value : current))
  }

  const handleToChange = (value) => {
    if (!value) return
    setToDate(value)
    setFromDate((current) => (current && current > value ? value : current))
  }

  const handleToday = () => {
    const today = todayISO()
    setFromDate(today)
    setToDate(today)
  }

  const handleStatusChange = (roomId, nextStatus) => {
    setStatusesByRange((current) => ({
      ...current,
      [rangeKey]: {
        ...(current[rangeKey] || {}),
        [roomId]: nextStatus,
      },
    }))
  }

  const rooms = useMemo(
    () =>
      roomRecords.map((room) => ({
        ...room,
        status: rangeStatuses[room.id] || ROOM_STATUS.ENABLED,
      })),
    [rangeStatuses, roomRecords],
  )

  const editingRoom = editingRoomId
    ? roomRecords.find((room) => room.id === editingRoomId) || null
    : newRoomDraft

  const handleAddRoom = () => {
    const highestNumber = roomRecords.reduce((max, room) => {
      const value = Number(room.number)
      return Number.isFinite(value) ? Math.max(max, value) : max
    }, 100)
    const nextNumber = String(highestNumber + 1)
    setNewRoomDraft({
      id: `room-${nextNumber}`,
      number: nextNumber,
      roomTypeId: `room-type-${nextNumber}`,
      roomTypeName: 'New Room',
      name: 'New Room',
      price: '',
      originalPrice: '',
      guests: '2 Adults',
      bed: '1 King Bed',
      size: '1098 sq ft',
      view: 'Private Bathroom',
      badge: '',
      tagline: '',
      description: '',
      image: '',
      alt: '',
      gallery: [],
      amenities: [],
      goodToKnow: [],
    })
  }

  const closeEditor = () => {
    setEditingRoomId(null)
    setNewRoomDraft(null)
  }

  const handleSaveRoom = (updated) => {
    if (newRoomDraft && updated.id === newRoomDraft.id) {
      setRoomRecords((current) => [
        ...current,
        { ...updated, roomTypeName: updated.name },
      ])
    } else {
      setRoomRecords((current) =>
        current.map((room) =>
          room.id === updated.id
            ? { ...room, ...updated, roomTypeName: updated.name }
            : room,
        ),
      )
    }
    closeEditor()
  }

  const counts = rooms.reduce(
    (totals, room) => {
      totals[room.status] = (totals[room.status] || 0) + 1
      return totals
    },
    {
      [ROOM_STATUS.ENABLED]: 0,
      [ROOM_STATUS.DISABLED]: 0,
    },
  )

  const dayCount = Math.max(1, getNights(fromDate, addDays(toDate, 1)))
  const rangeLabel =
    fromDate === toDate
      ? formatDisplayDate(fromDate, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : `${formatDisplayDate(fromDate, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })} – ${formatDisplayDate(toDate, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}`

  return (
    <section className="mt-3">
      <div className="rounded-[18px] border border-[#0e283e]/8 bg-white px-3 py-2 shadow-[0_5px_14px_rgba(14,40,62,0.04)]">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
              Room schedule
            </p>
            <p className="text-[11.5px] font-semibold text-ink">
              {rangeLabel}
            </p>
            <span className="hidden h-1 w-1 rounded-full bg-ink-muted/40 sm:block" />
            <p className="text-[10.5px] text-ink-muted">
              {dayCount} {dayCount === 1 ? 'day' : 'days'} selected
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DateBox
              id="room-range-from"
              label="From"
              value={fromDate}
              onChange={handleFromChange}
            />
            <DateBox
              id="room-range-to"
              label="To"
              value={toDate}
              onChange={handleToChange}
            />
            <button
              type="button"
              onClick={handleToday}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
            >
              <CalendarDays className="h-3.5 w-3.5 text-[#8f7443]" />
              Today
            </button>
          </div>
        </div>
      </div>

      <div className="relative mt-2.5 overflow-hidden rounded-[24px] border border-[#0e283e]/10 bg-gradient-to-b from-[#f1eadf] via-[#f7f2e9] to-[#e9e0d3] p-2 shadow-[0_10px_30px_rgba(14,40,62,0.07)] sm:p-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(rgba(14,40,62,0.12) 0.75px, transparent 0.75px)',
            backgroundSize: '18px 18px',
          }}
        />

        <div className="relative mx-auto max-w-[1080px]">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h3 className="font-display text-[18px] font-semibold leading-tight text-ink sm:text-[20px]">
                Room controls
              </h3>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8f7443]">
                Selected dates
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <CountPill
                label="enabled"
                count={counts[ROOM_STATUS.ENABLED]}
                classes="border-[#b9dfc7] bg-[#eaf7ee] text-[#1f6b48]"
                dot="bg-[#2e7d5b]"
              />
              <CountPill
                label="disabled"
                count={counts[ROOM_STATUS.DISABLED]}
                classes="border-[#d3dbe2] bg-[#eef1f4] text-[#475467]"
                dot="bg-[#667085]"
              />
              <button
                type="button"
                onClick={handleAddRoom}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#173e5e] to-[#0e283e] px-3 text-[10px] font-semibold text-white shadow-[0_6px_16px_rgba(14,40,62,0.18)] transition hover:from-[#1d4b70] hover:to-[#12324d] active:scale-[0.97]"
              >
                <Plus className="h-3 w-3" strokeWidth={2.4} />
                Add room
              </button>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto h-3.5 w-[90%] sm:h-4"
          >
            <div
              className="absolute inset-0 bg-gradient-to-b from-[#28587f] via-[#173e5e] to-[#102c44]"
              style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
            />
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0a1f32]/30" />
          </div>

          <div className="rounded-b-[20px] rounded-t-[8px] border border-white/10 bg-gradient-to-b from-[#173e5e] via-[#102c44] to-[#0a1f32] p-2 shadow-[0_16px_34px_rgba(7,24,39,0.24)]">
            <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5 pt-0.5 text-white">
              <div className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-md border border-white/10 bg-white/10">
                  <JoysStayLogo className="h-3.5 w-4 text-[#e8ce9c]" />
                </span>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#e8ce9c]">
                    JoysStay House
                  </p>
                  <p className="text-[8.5px] text-white/50">
                    {rooms.length} rooms · lobby
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[8px] font-medium text-white/65">
                Enable · Disable
              </span>
            </div>

            <RoomGrid
              rooms={rooms}
              statuses={rangeStatuses}
              onChange={handleStatusChange}
              onEdit={(room) => setEditingRoomId(room.id)}
              includeLobby
            />
          </div>
        </div>
      </div>

      {editingRoom ? (
        <RoomEditModal
          key={editingRoom.id}
          room={editingRoom}
          isNew={Boolean(newRoomDraft)}
          onClose={closeEditor}
          onSave={handleSaveRoom}
        />
      ) : null}
    </section>
  )
}
