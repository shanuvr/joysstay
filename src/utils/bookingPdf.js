import {
  formatGuestBreakdown,
  formatINR,
  formatLongDate,
} from './booking'

const PAGE_W = 1240
const PAGE_H = 1754
const PDF_W = 595
const PDF_H = 842

const C = {
  navy: '#102a43',
  ink: '#1f2a35',
  muted: '#6b7280',
  soft: '#8a94a0',
  line: '#e6e2d9',
  cream: '#faf8f4',
  gold: '#a8843f',
  green: '#177245',
  greenSoft: '#e8f4ec',
  white: '#ffffff',
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function fillRoundRect(ctx, x, y, w, h, r, fillStyle) {
  roundRectPath(ctx, x, y, w, h, r)
  ctx.fillStyle = fillStyle
  ctx.fill()
}

function strokeRoundRect(ctx, x, y, w, h, r, strokeStyle, lineWidth = 1) {
  roundRectPath(ctx, x, y, w, h, r)
  ctx.strokeStyle = strokeStyle
  ctx.lineWidth = lineWidth
  ctx.stroke()
}

function drawCoverImage(ctx, img, x, y, w, h, r) {
  if (!img) return false
  ctx.save()
  roundRectPath(ctx, x, y, w, h, r)
  ctx.clip()
  const scale = Math.max(w / img.width, h / img.height)
  const dw = img.width * scale
  const dh = img.height * scale
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  ctx.restore()
  return true
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let current = ''
  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  })
  if (current) lines.push(current)
  return lines
}

function drawWrapped(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
  const {
    font = '400 13px Arial',
    color = C.muted,
    align = 'left',
    maxLines = 4,
  } = options
  ctx.save()
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'alphabetic'
  const lines = wrapLines(ctx, text, maxWidth).slice(0, maxLines)
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight)
  })
  ctx.restore()
  return y + lines.length * lineHeight
}

function drawRule(ctx, y, x, width) {
  ctx.save()
  ctx.strokeStyle = C.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + width, y)
  ctx.stroke()
  ctx.restore()
}

function formatPhone(value) {
  const raw = String(value || '').trim()
  if (!raw) return '—'
  return raw.startsWith('+') ? raw : `+91 ${raw}`
}

async function renderBookingCanvas(booking) {
  const canvas = document.createElement('canvas')
  canvas.width = PAGE_W
  canvas.height = PAGE_H
  const ctx = canvas.getContext('2d')

  const [logo, roomImage] = await Promise.all([
    loadImage('/pictures/joysstay-logo-blue.png'),
    loadImage(booking.stay?.room?.image),
  ])

  const guest = booking.guest || {}
  const stay = booking.stay || {}
  const room = stay.room || {}
  const pricing = booking.pricing || {}
  const nights = Number(stay.nights) || 0
  const payAtCheckIn = booking.payment === 'Pay at check-in'
  const fullName =
    [guest.firstName, guest.lastName].filter(Boolean).join(' ').trim() ||
    'Guest'
  const margin = 88
  const contentW = PAGE_W - margin * 2
  const right = PAGE_W - margin

  // Page
  ctx.fillStyle = C.white
  ctx.fillRect(0, 0, PAGE_W, PAGE_H)

  // Header
  if (logo) {
    const maxW = 190
    const maxH = 46
    const ratio = Math.min(maxW / logo.width, maxH / logo.height)
    const dw = logo.width * ratio
    const dh = logo.height * ratio
    ctx.drawImage(logo, margin, 68 + (46 - dh) / 2, dw, dh)
  } else {
    ctx.textAlign = 'left'
    ctx.fillStyle = C.navy
    ctx.font = '700 27px Georgia'
    ctx.fillText('JoysStay', margin, 102)
  }

  ctx.textAlign = 'right'
  ctx.fillStyle = C.muted
  ctx.font = '700 10px Arial'
  ctx.fillText('BOOKING CONFIRMATION', right, 76)
  ctx.fillStyle = C.soft
  ctx.font = '600 9px Arial'
  ctx.fillText('CONFIRMATION ID', right, 102)
  ctx.fillStyle = C.navy
  ctx.font = '700 17px "Courier New", monospace'
  ctx.fillText(booking.id || '—', right, 126)

  drawRule(ctx, 160, margin, contentW)

  // Greeting
  ctx.save()
  ctx.fillStyle = C.green
  ctx.beginPath()
  ctx.arc(margin + 4, 190, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.textAlign = 'left'
  ctx.fillStyle = C.green
  ctx.font = '700 10px Arial'
  ctx.fillText('BOOKING CONFIRMED', margin + 16, 193.5)

  let y = 244
  const greeting = `Your stay is confirmed${guest.firstName ? `, ${guest.firstName}` : ''}.`
  const greetEnd = drawWrapped(ctx, greeting, margin, y, contentW, 44, {
    font: '700 37px Georgia',
    color: C.navy,
    maxLines: 2,
  })
  const introEnd = drawWrapped(
    ctx,
    'Thank you for booking with JoysStay. Keep this confirmation handy and present it at check-in.',
    margin,
    greetEnd + 10,
    780,
    22,
    { font: '400 13.5px Arial', color: C.muted, maxLines: 2 },
  )

  // Confirmation strip
  const stripY = introEnd + 20
  const stripH = 68
  fillRoundRect(ctx, margin, stripY, contentW, stripH, 12, C.cream)
  strokeRoundRect(ctx, margin, stripY, contentW, stripH, 12, '#ebe6dc')
  ctx.textAlign = 'left'
  ctx.fillStyle = C.soft
  ctx.font = '600 9px Arial'
  ctx.fillText('CONFIRMATION ID', margin + 24, stripY + 26)
  ctx.fillStyle = C.ink
  ctx.font = '700 18px "Courier New", monospace'
  ctx.fillText(booking.id || '—', margin + 24, stripY + 51)

  fillRoundRect(ctx, right - 24 - 112, stripY + 20, 112, 28, 14, C.greenSoft)
  ctx.textAlign = 'center'
  ctx.fillStyle = C.green
  ctx.font = '700 9.5px Arial'
  ctx.fillText('CONFIRMED', right - 24 - 56, stripY + 38)

  // Room
  y = stripY + stripH + 42
  ctx.textAlign = 'left'
  const hasImage = Boolean(roomImage)
  const imgW = 236
  const imgH = 158
  if (hasImage) {
    drawCoverImage(ctx, roomImage, margin, y, imgW, imgH, 12)
  }
  const roomX = hasImage ? margin + imgW + 36 : margin
  const roomW = right - roomX

  ctx.fillStyle = C.soft
  ctx.font = '700 9px Arial'
  ctx.fillText('YOUR ROOM', roomX, y + 14)

  const nameEnd = drawWrapped(ctx, room.name || 'Room', roomX, y + 48, roomW, 31, {
    font: '700 26px Georgia',
    color: C.navy,
    maxLines: 2,
  })
  let roomY = nameEnd + 4
  const roomMeta = [room.bed, room.size, room.view].filter(Boolean).join('  ·  ')
  if (roomMeta) {
    const metaEnd = drawWrapped(ctx, roomMeta, roomX, roomY, roomW, 20, {
      font: '500 12.5px Arial',
      color: C.muted,
      maxLines: 2,
    })
    roomY = metaEnd + 2
  }
  if (room.tagline) {
    roomY = drawWrapped(ctx, room.tagline, roomX, roomY, roomW, 20, {
      font: 'italic 400 12.5px Georgia',
      color: C.gold,
      maxLines: 2,
    })
  }
  const roomBottom = Math.max(hasImage ? y + imgH : 0, roomY)
  y = roomBottom + 42

  // Stay grid
  drawRule(ctx, y - 22, margin, contentW)
  const columns = [
    { label: 'CHECK-IN', value: formatLongDate(stay.checkIn), sub: 'From 2:00 PM' },
    { label: 'CHECK-OUT', value: formatLongDate(stay.checkOut), sub: 'Until 11:00 AM' },
    {
      label: 'GUESTS',
      value: formatGuestBreakdown(stay.guests || { adults: 1, children: 0 }),
      sub: fullName,
    },
    {
      label: 'NIGHTS',
      value: `${nights} ${nights === 1 ? 'night' : 'nights'}`,
      sub: room.price ? `${formatINR(room.price)} / night` : '',
    },
  ]
  const colW = contentW / 4
  columns.forEach((column, index) => {
    const x = margin + index * colW
    ctx.textAlign = 'left'
    ctx.fillStyle = C.soft
    ctx.font = '700 9px Arial'
    ctx.fillText(column.label, x, y + 4)
    ctx.fillStyle = C.ink
    ctx.font = '600 13.5px Arial'
    ctx.fillText(column.value || '—', x, y + 32)
    if (column.sub) {
      ctx.fillStyle = C.muted
      ctx.font = '400 11px Arial'
      ctx.fillText(column.sub, x, y + 53)
    }
  })
  y += 86

  drawRule(ctx, y, margin, contentW)
  y += 40

  // Guest details & payment columns
  const leftX = margin
  const leftW = 440
  const payX = 650
  const payW = right - payX

  ctx.textAlign = 'left'
  ctx.fillStyle = C.soft
  ctx.font = '700 9px Arial'
  ctx.fillText('GUEST DETAILS', leftX, y)

  const guestRows = [
    ['Lead guest', fullName],
    ['Mobile', formatPhone(booking.mobile)],
    ['Email', guest.email || '—'],
    ['Country / region', guest.country || '—'],
  ]
  let guestY = y + 30
  guestRows.forEach(([label, value]) => {
    ctx.textAlign = 'left'
    ctx.fillStyle = C.muted
    ctx.font = '400 11px Arial'
    ctx.fillText(label, leftX, guestY)
    const valueEnd = drawWrapped(ctx, value, leftX + 118, guestY, leftW - 118, 18, {
      font: '600 12.5px Arial',
      color: C.ink,
      maxLines: 2,
    })
    guestY = Math.max(guestY + 30, valueEnd + 10)
  })

  ctx.textAlign = 'left'
  ctx.fillStyle = C.soft
  ctx.font = '700 9px Arial'
  ctx.fillText('PAYMENT SUMMARY', payX, y)

  let payY = y + 30
  const paymentRows = [
    [
      `Room charges (${nights} × ${formatINR(room.price || 0)})`,
      formatINR(pricing.roomTotal || 0),
    ],
    ['Taxes & fees (12% GST)', formatINR(pricing.taxes || 0)],
    ['Payment method', booking.payment || 'Pay at check-in'],
  ]
  paymentRows.forEach(([label, value]) => {
    ctx.textAlign = 'left'
    ctx.fillStyle = C.muted
    ctx.font = '400 11.5px Arial'
    ctx.fillText(label, payX, payY)
    ctx.textAlign = 'right'
    ctx.fillStyle = C.ink
    ctx.font = '600 12.5px Arial'
    ctx.fillText(value, right, payY)
    payY += 32
  })

  drawRule(ctx, payY - 8, payX, payW)
  payY += 20
  ctx.textAlign = 'left'
  ctx.fillStyle = C.navy
  ctx.font = '700 12.5px Arial'
  ctx.fillText(payAtCheckIn ? 'Total payable at check-in' : 'Total paid', payX, payY + 8)
  ctx.textAlign = 'right'
  ctx.fillStyle = C.navy
  ctx.font = '700 30px Georgia'
  ctx.fillText(formatINR(pricing.total || 0), right, payY + 10)
  ctx.fillStyle = C.muted
  ctx.font = '400 10px Arial'
  ctx.fillText('Includes 12% GST', right, payY + 32)
  const payBottom = payY + 40

  y = Math.max(guestY, payBottom) + 26

  drawRule(ctx, y, margin, contentW)
  y += 36

  // Important info
  ctx.textAlign = 'left'
  ctx.fillStyle = C.soft
  ctx.font = '700 9px Arial'
  ctx.fillText('IMPORTANT INFORMATION', margin, y)
  y += 28

  const notes = [
    'Check-in from 2:00 PM · Check-out until 11:00 AM.',
    'Please present this confirmation and a valid government-issued photo ID at check-in.',
    'Free Wi-Fi, air conditioning and parking are included with every room.',
    'For assistance with this booking, call +91 98765 43210 or email hello@joysstay.com.',
  ]
  notes.forEach((note) => {
    ctx.save()
    ctx.fillStyle = C.gold
    ctx.beginPath()
    ctx.arc(margin + 3, y - 4, 2.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    const end = drawWrapped(ctx, note, margin + 18, y, contentW - 18, 20, {
      font: '400 11.5px Arial',
      color: C.muted,
      maxLines: 2,
    })
    y = end + 8
  })

  // Footer
  const footerY = PAGE_H - 166
  drawRule(ctx, footerY, margin, contentW)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.navy
  ctx.font = '700 17px Georgia'
  ctx.fillText('JoysStay', margin, footerY + 38)
  ctx.fillStyle = C.muted
  ctx.font = '400 10.5px Arial'
  ctx.fillText('Patturaikkal, Thrissur, Kerala, India', margin, footerY + 62)

  ctx.textAlign = 'right'
  ctx.fillStyle = C.muted
  ctx.font = '400 10.5px Arial'
  ctx.fillText('+91 98765 43210  ·  hello@joysstay.com', right, footerY + 38)
  ctx.fillStyle = C.gold
  ctx.font = '600 9px Arial'
  ctx.fillText('COMFORT STAY ALWAYS', right, footerY + 62)

  return canvas
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1]
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function concatBytes(...chunks) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
  const result = new Uint8Array(total)
  let offset = 0
  chunks.forEach((chunk) => {
    result.set(chunk, offset)
    offset += chunk.length
  })
  return result
}

function buildPdfFromJpeg(jpegBytes, width, height) {
  const encoder = new TextEncoder()
  const content = `q\n${PDF_W} 0 0 ${PDF_H} 0 0 cm\n/Im0 Do\nQ`
  const contentBytes = encoder.encode(content)

  const objects = [
    null,
    encoder.encode('<< /Type /Catalog /Pages 2 0 R >>'),
    encoder.encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
    encoder.encode(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_W} ${PDF_H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    ),
    concatBytes(
      encoder.encode(
        `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
      ),
      jpegBytes,
      encoder.encode('\nendstream'),
    ),
    concatBytes(
      encoder.encode(`<< /Length ${contentBytes.length} >>\nstream\n`),
      contentBytes,
      encoder.encode('\nendstream'),
    ),
  ]

  const chunks = []
  const offsets = []
  let offset = 0
  const push = (chunk) => {
    chunks.push(chunk)
    offset += chunk.length
  }

  push(encoder.encode('%PDF-1.4\n'))
  for (let i = 1; i < objects.length; i += 1) {
    offsets[i] = offset
    push(encoder.encode(`${i} 0 obj\n`))
    push(objects[i])
    push(encoder.encode('\nendobj\n'))
  }

  const xrefOffset = offset
  let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let i = 1; i < objects.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  xref += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  push(encoder.encode(xref))

  return new Blob(chunks, { type: 'application/pdf' })
}

export async function downloadBookingPdf(booking) {
  const canvas = await renderBookingCanvas(booking)
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95)
  const jpegBytes = dataUrlToBytes(dataUrl)
  const pdfBlob = buildPdfFromJpeg(jpegBytes, PAGE_W, PAGE_H)

  const url = URL.createObjectURL(pdfBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `JoysStay-${booking.id}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
