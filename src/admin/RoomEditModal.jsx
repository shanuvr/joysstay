import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Link2,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const inputBase =
  'h-10 w-full rounded-xl border border-[#0e283e]/12 bg-[#fbfaf7] px-3 text-[12.5px] font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-ink-muted/50 focus:border-[#1a4468] focus:bg-white focus:ring-2 focus:ring-[#1a4468]/10'

function Field({ label, hint, error, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">
        {label}
        {hint ? (
          <span className="font-medium normal-case tracking-normal text-ink-muted/70">
            {hint}
          </span>
        ) : null}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-[10.5px] font-semibold text-[#b42318]">
          {error}
        </span>
      ) : null}
    </label>
  )
}

function Section({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-[#0e283e]/8 bg-white p-3 shadow-[0_5px_16px_rgba(14,40,62,0.04)] sm:p-4">
      <div className="mb-3">
        <h3 className="font-display text-[15px] font-semibold leading-tight text-ink sm:text-[16px]">
          {title}
        </h3>
        {description ? (
          <p className="mt-0.5 text-[10.5px] leading-snug text-ink-muted">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  )
}

function ListEditor({ items, onChange, placeholder, addLabel = 'Add item' }) {
  const [value, setValue] = useState('')

  const addItem = () => {
    const trimmed = value.trim()
    if (!trimmed) return
    if (!items.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...items, trimmed])
    }
    setValue('')
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="text-[11px] text-ink-muted/75">
            Nothing added yet.
          </span>
        ) : (
          items.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="inline-flex items-center gap-1 rounded-full border border-[#0e283e]/10 bg-[#f7f4ee] py-1 pl-2.5 pr-1 text-[10.5px] font-semibold text-ink"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() =>
                  onChange(items.filter((_, itemIndex) => itemIndex !== index))
                }
                aria-label={`Remove ${item}`}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-ink-muted transition hover:bg-[#b42318]/10 hover:text-[#b42318]"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))
        )}
      </div>

      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addItem()
            }
          }}
          placeholder={placeholder}
          className={`${inputBase} h-9`}
        />
        <button
          type="button"
          onClick={addItem}
          disabled={!value.trim()}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-[#1a4468]/30 hover:bg-[#f6f9fc] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      </div>
    </div>
  )
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error(`${file.name} is not an image file.`))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error(`${file.name} is larger than 8 MB.`))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.readAsDataURL(file)
  })
}

function initialPhotos(room) {
  if (Array.isArray(room.gallery) && room.gallery.length > 0) {
    return room.gallery
      .filter((photo) => photo?.src)
      .map((photo) => ({ src: photo.src, alt: photo.alt || '' }))
  }
  if (room.image) {
    return [{ src: room.image, alt: room.alt || '' }]
  }
  return []
}

export default function RoomEditModal({ room, onClose, onSave, isNew = false }) {
  const [draft, setDraft] = useState(() => ({
    name: room.name || '',
    badge: room.badge || '',
    tagline: room.tagline || '',
    description: room.description || '',
    price: String(room.price ?? ''),
    originalPrice: room.originalPrice ? String(room.originalPrice) : '',
    guests: room.guests || '2 Adults',
    bed: room.bed || '',
    size: room.size || '',
    view: room.view || '',
    amenities: Array.isArray(room.amenities) ? [...room.amenities] : [],
    goodToKnow: Array.isArray(room.goodToKnow) ? [...room.goodToKnow] : [],
  }))
  const [photos, setPhotos] = useState(() => initialPhotos(room))
  const [photoUrl, setPhotoUrl] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const fileInputRef = useRef(null)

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

  const setField = (field, value) => {
    setDraft((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setFormError('')
  }

  const handleReset = () => {
    setDraft({
      name: room.name || '',
      badge: room.badge || '',
      tagline: room.tagline || '',
      description: room.description || '',
      price: String(room.price ?? ''),
      originalPrice: room.originalPrice ? String(room.originalPrice) : '',
      guests: room.guests || '2 Adults',
      bed: room.bed || '',
      size: room.size || '',
      view: room.view || '',
      amenities: Array.isArray(room.amenities) ? [...room.amenities] : [],
      goodToKnow: Array.isArray(room.goodToKnow) ? [...room.goodToKnow] : [],
    })
    setPhotos(initialPhotos(room))
    setErrors({})
    setFormError('')
    setPhotoError('')
  }

  const addPhotoUrl = () => {
    const trimmed = photoUrl.trim()
    if (!trimmed) return
    if (
      !/^(https?:\/\/|\/|data:image\/)/i.test(trimmed)
    ) {
      setPhotoError('Enter a valid image URL or path (https://… or /pictures/…).')
      return
    }
    setPhotos((previous) => [
      ...previous,
      { src: trimmed, alt: `${draft.name} photo` },
    ])
    setPhotoUrl('')
    setPhotoError('')
  }

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (files.length === 0) return
    setPhotoError('')
    try {
      const results = await Promise.all(
        files.map(async (file) => ({
          src: await readImageFile(file),
          alt: `${draft.name} photo`,
        })),
      )
      setPhotos((previous) => [...previous, ...results])
    } catch (error) {
      setPhotoError(error.message || 'Unable to add that image.')
    }
  }

  const setCover = (index) => {
    if (index === 0) return
    setPhotos((previous) => {
      const next = [...previous]
      const [selected] = next.splice(index, 1)
      next.unshift(selected)
      return next
    })
  }

  const movePhoto = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= photos.length) return
    setPhotos((previous) => {
      const next = [...previous]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  const updatePhotoAlt = (index, alt) => {
    setPhotos((previous) =>
      previous.map((photo, photoIndex) =>
        photoIndex === index ? { ...photo, alt } : photo,
      ),
    )
  }

  const removePhoto = (index) => {
    setPhotos((previous) => previous.filter((_, photoIndex) => photoIndex !== index))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const name = draft.name.trim()
    const price = Number(draft.price)
    const originalPrice = draft.originalPrice.trim()
      ? Number(draft.originalPrice)
      : 0

    if (name.length < 2) nextErrors.name = 'Enter a room name.'
    if (!Number.isFinite(price) || price <= 0) {
      nextErrors.price = 'Enter a valid price greater than 0.'
    }
    if (!Number.isFinite(originalPrice) || originalPrice < 0) {
      nextErrors.originalPrice = 'Enter a valid amount or leave it empty.'
    }
    if (!draft.guests.trim()) nextErrors.guests = 'Enter guest capacity.'
    if (!draft.bed.trim()) nextErrors.bed = 'Enter the bed type.'
    if (photos.length === 0) {
      setPhotoError('Add at least one photo for this room.')
    }

    if (Object.keys(nextErrors).length > 0 || photos.length === 0) {
      setErrors(nextErrors)
      setFormError('Please fix the highlighted fields before saving.')
      return
    }

    const cleanPhotos = photos.map((photo) => ({
      src: photo.src,
      alt: photo.alt.trim() || name,
    }))

    onSave({
      ...room,
      name,
      roomTypeName: name,
      badge: draft.badge.trim(),
      tagline: draft.tagline.trim(),
      description: draft.description.trim(),
      price: Math.round(price),
      originalPrice: Math.round(originalPrice),
      guests: draft.guests.trim(),
      bed: draft.bed.trim(),
      size: draft.size.trim(),
      view: draft.view.trim(),
      image: cleanPhotos[0].src,
      alt: cleanPhotos[0].alt,
      gallery: cleanPhotos,
      amenities: draft.amenities,
      goodToKnow: draft.goodToKnow,
    })
  }

  return createPortal(
    <div className="fixed inset-0 z-[160] flex items-end justify-center bg-[#071827]/65 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close edit room window"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-room-title"
        className="relative flex max-h-[94vh] w-full max-w-[920px] flex-col overflow-hidden rounded-t-[24px] bg-cream shadow-[0_30px_80px_rgba(4,16,28,0.45)] sm:max-h-[90vh] sm:rounded-[24px]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#0e283e]/8 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#0e283e]/10 bg-[#f3efe7]">
              {photos[0]?.src ? (
                <img
                  src={photos[0].src}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus className="h-4 w-4 text-[#8f7443]" />
              )}
            </span>
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#8f7443]">
                {isNew ? `New room · ${room.number}` : `Room ${room.number} · ${room.roomTypeId}`}
              </p>
              <h2
                id="edit-room-title"
                className="font-display text-[19px] font-semibold leading-tight text-ink sm:text-[21px]"
              >
                {isNew ? 'Add a new room' : 'Edit room details'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0e283e]/12 bg-white text-ink-muted shadow-sm transition hover:border-[#0e283e]/25 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <form
          onSubmit={handleSubmit}
          id="edit-room-form"
          noValidate
          className="flex-1 space-y-3 overflow-y-auto px-3 py-3 sm:px-5 sm:py-4"
        >
          <Section
            title="Basic information"
            description="Shown on room cards, the rooms page and booking flow."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Room name" error={errors.name} className="sm:col-span-2">
                <input
                  type="text"
                  value={draft.name}
                  onChange={(event) => setField('name', event.target.value)}
                  placeholder="e.g. 1 Bedroom Deluxe"
                  className={inputBase}
                />
              </Field>
              <Field label="Badge" hint="Optional">
                <input
                  type="text"
                  value={draft.badge}
                  onChange={(event) => setField('badge', event.target.value)}
                  placeholder="Recommended"
                  className={inputBase}
                />
              </Field>
              <Field label="Tagline" hint="Optional">
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(event) => setField('tagline', event.target.value)}
                  placeholder="Preferred by couples · Calm & spacious."
                  className={inputBase}
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <textarea
                  value={draft.description}
                  onChange={(event) => setField('description', event.target.value)}
                  rows={3}
                  placeholder="Describe the room, comfort and included amenities…"
                  className={`${inputBase} h-auto resize-y py-2.5 leading-relaxed`}
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Pricing & room details"
            description="Rates are per night. Capacity is used to match guests to rooms."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field label="Price / night (₹)" error={errors.price}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  value={draft.price}
                  onChange={(event) => setField('price', event.target.value)}
                  className={inputBase}
                />
              </Field>
              <Field label="Original price (₹)" hint="Optional" error={errors.originalPrice}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  value={draft.originalPrice}
                  onChange={(event) =>
                    setField('originalPrice', event.target.value)
                  }
                  placeholder="Strike-through rate"
                  className={inputBase}
                />
              </Field>
              <Field label="Guests" error={errors.guests}>
                <input
                  type="text"
                  value={draft.guests}
                  onChange={(event) => setField('guests', event.target.value)}
                  placeholder="2 Adults"
                  className={inputBase}
                />
              </Field>
              <Field label="Bed" error={errors.bed}>
                <input
                  type="text"
                  value={draft.bed}
                  onChange={(event) => setField('bed', event.target.value)}
                  placeholder="1 King Bed"
                  className={inputBase}
                />
              </Field>
              <Field label="Size">
                <input
                  type="text"
                  value={draft.size}
                  onChange={(event) => setField('size', event.target.value)}
                  placeholder="1098 sq ft"
                  className={inputBase}
                />
              </Field>
              <Field label="View / highlight">
                <input
                  type="text"
                  value={draft.view}
                  onChange={(event) => setField('view', event.target.value)}
                  placeholder="Private Bathroom"
                  className={inputBase}
                />
              </Field>
            </div>
          </Section>

          <Section
            title="Photos"
            description="The first photo is the cover image. Upload files or add image links."
          >
            {photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((photo, index) => {
                  const isCover = index === 0
                  return (
                    <div
                      key={`${photo.src.slice(0, 32)}-${index}`}
                      className={`overflow-hidden rounded-xl border bg-[#fbfaf7] ${
                        isCover
                          ? 'border-[#1a4468]/40 ring-2 ring-[#1a4468]/10'
                          : 'border-[#0e283e]/10'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f3efe7]">
                        <img
                          src={photo.src}
                          alt={photo.alt || ''}
                          className="h-full w-full object-cover"
                        />
                        {isCover ? (
                          <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#102c44] px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-[#e8ce9c] shadow-sm">
                            <Star className="h-2 w-2 fill-current" />
                            Cover
                          </span>
                        ) : null}
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1 bg-gradient-to-t from-[#071827]/75 to-transparent px-1.5 pb-1.5 pt-5">
                          {!isCover ? (
                            <button
                              type="button"
                              onClick={() => setCover(index)}
                              title="Set as cover photo"
                              aria-label="Set as cover photo"
                              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#0e283e] shadow-sm transition hover:bg-white"
                            >
                              <Check className="h-3 w-3" strokeWidth={2.6} />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => movePhoto(index, -1)}
                            disabled={index === 0}
                            title="Move left"
                            aria-label="Move photo left"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#0e283e] shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePhoto(index, 1)}
                            disabled={index === photos.length - 1}
                            title="Move right"
                            aria-label="Move photo right"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#0e283e] shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            title="Remove photo"
                            aria-label="Remove photo"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#b42318] text-white shadow-sm transition hover:bg-[#912018]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="p-1.5">
                        <input
                          type="text"
                          value={photo.alt}
                          onChange={(event) =>
                            updatePhotoAlt(index, event.target.value)
                          }
                          placeholder="Alt text"
                          aria-label={`Alt text for photo ${index + 1}`}
                          className="h-7 w-full rounded-md border border-[#0e283e]/10 bg-white px-1.5 text-[10px] font-medium text-ink outline-none transition placeholder:text-ink-muted/45 focus:border-[#1a4468]"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#0e283e]/18 bg-[#fbfaf7] px-4 py-6 text-center">
                <ImagePlus className="h-5 w-5 text-[#8f7443]" />
                <p className="mt-1.5 text-[11.5px] font-semibold text-ink">
                  No photos yet
                </p>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  Upload a photo or paste an image URL below.
                </p>
              </div>
            )}

            {photoError ? (
              <p className="mt-2 text-[10.5px] font-semibold text-[#b42318]">
                {photoError}
              </p>
            ) : null}

            <div className="mt-3 grid gap-2 rounded-xl border border-[#0e283e]/8 bg-[#fbfaf7] p-2.5 sm:grid-cols-[1fr_auto]">
              <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-[#0e283e]/10 bg-white px-2">
                <Link2 className="h-3.5 w-3.5 shrink-0 text-[#8f7443]" />
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(event) => {
                    setPhotoUrl(event.target.value)
                    setPhotoError('')
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      addPhotoUrl()
                    }
                  }}
                  placeholder="Add photo by URL — https://… or /pictures/…"
                  className="h-8 w-full bg-transparent text-[11px] font-medium text-ink outline-none placeholder:text-ink-muted/50"
                />
                <button
                  type="button"
                  onClick={addPhotoUrl}
                  disabled={!photoUrl.trim()}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#102c44] px-2 text-[10px] font-semibold text-white transition hover:bg-[#173e5e] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUpload}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink transition hover:border-[#1a4468]/30 hover:bg-[#f6f9fc]"
              >
                <Upload className="h-3.5 w-3.5 text-[#8f7443]" />
                Upload photos
              </button>
            </div>
          </Section>

          <div className="grid gap-3 lg:grid-cols-2">
            <Section
              title="Amenities"
              description="Features guests see listed for this room."
            >
              <ListEditor
                items={draft.amenities}
                onChange={(items) => setField('amenities', items)}
                placeholder="e.g. Private bathroom with shower"
                addLabel="Add"
              />
            </Section>
            <Section
              title="Good to know"
              description="Important notes, limits and policies for the room."
            >
              <ListEditor
                items={draft.goodToKnow}
                onChange={(items) => setField('goodToKnow', items)}
                placeholder="e.g. Max 2 adults"
                addLabel="Add"
              />
            </Section>
          </div>
        </form>

        {/* Footer */}
        <div className="flex flex-col gap-2.5 border-t border-[#0e283e]/8 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-3.5">
          <div className="min-w-0">
            {formError ? (
              <p className="text-[10.5px] font-semibold text-[#b42318]">
                {formError}
              </p>
            ) : (
              <p className="hidden text-[10.5px] text-ink-muted sm:block">
                {isNew
                  ? 'Add the room details and photos, then save to create it.'
                  : 'Changes apply to the room card and its details.'}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#0e283e]/12 bg-white px-3 text-[11px] font-semibold text-ink-muted transition hover:border-[#0e283e]/25 hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 cursor-pointer items-center rounded-full border border-[#0e283e]/12 bg-white px-4 text-[11.5px] font-semibold text-ink transition hover:border-[#0e283e]/25 hover:bg-[#f7f4ee]"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-room-form"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#173e5e] to-[#0e283e] px-4 text-[11.5px] font-semibold text-white shadow-[0_8px_20px_rgba(14,40,62,0.2)] transition hover:from-[#1d4b70] hover:to-[#12324d] active:scale-[0.98]"
              >
                <Save className="h-3.5 w-3.5" />
                {isNew ? 'Add room' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
