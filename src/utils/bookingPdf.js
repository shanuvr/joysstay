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
  navy: '#0e283e',
  navyLight: '#173e5e',
  gold: '#a8843f',
  goldSoft: '#e8ce9c',
  cream: '#f7f4ee',
  white: '#ffffff',
  ink: '#142330',
  muted: '#66717c',
  line: '#e5e0d6',
  green: '#177245',
  greenSoft: '#e4f3e8',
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

function drawLabelValue(ctx, label, value, x, y, valueX, maxWidth) {
  ctx.save()
  ctx.font = '600 12px Arial'
  ctx.fillStyle = C.muted
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(label, x, y)
  ctx.font = '600 14px Arial'
  ctx.fillStyle = C.ink
  ctx.textAlign = 'right'
  const lines = wrapLines(ctx, value, maxWidth)
  lines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, valueX, y + index * 18)
  })
  ctx.restore()
  return y + Math.max(1, Math.min(lines.length, 2)) * 18
}

function drawBullet(ctx, text, x, y, maxWidth, lineHeight = 25) {
  ctx.save()
  ctx.fillStyle = C.goldSoft
  ctx.beginPath()
  ctx.arc(x + 4, y - 4, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  return drawWrapped(ctx, text, x + 20, y, maxWidth - 20, lineHeight, {
    font: '400 13px Arial',
    color: C.muted,
  })
}

async function renderBookingCanvas(booking) {
  const canvas = document.createElement('canvas')
  canvas.width = PAGE_W
  canvas.height = PAGE_H
  const ctx = canvas.getContext('2d')

  const [logo, roomImage] = await Promise.all([
    loadImage('/pictures/joysstay-logo-blue.png'),
    loadImage(booking.stay.room?.image),
  ])

  const guest = booking.guest || {}
  const stay = booking.stay
  const room = stay.room
  const pricing = booking.pricing
  const payAtCheckIn = booking.payment === 'Pay at check-in'
  const fullName = `${guest.firstName || ''} ${guest.lastName || ''}`.trim()

  // Page background
  ctx.fillStyle = C.cream
  ctx.fillRect(0, 0, PAGE_W, PAGE_H)

  // Header band
  const headerGradient = ctx.createLinearGradient(0, 0, PAGE_W, 190)
  headerGradient.addColorStop(0, C.navyLight)
  headerGradient.addColorStop(0.55, C.navy)
  headerGradient.addColorStop(1, '#0a1f32')
  ctx.fillStyle = headerGradient
  ctx.fillRect(0, 0, PAGE_W, 190)

  ctx.save()
  ctx.globalAlpha = 0.12
  ctx.fillStyle = C.goldSoft
  ctx.beginPath()
  ctx.arc(1110, 20, 150, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(60, 180, 110, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Logo card
  fillRoundRect(ctx, 64, 52, 232, 86, 18, C.white)
  if (logo) {
    const maxW = 184
    const maxH = 52
    const ratio = Math.min(maxW / logo.width, maxH / logo.height)
    const dw = logo.width * ratio
    const dh = logo.height * ratio
    ctx.drawImage(
      logo,
      64 + (232 - dw) / 2,
      52 + (86 - dh) / 2,
      dw,
      dh,
    )
  } else {
    ctx.fillStyle = C.navy
    ctx.font = '700 26px Georgia'
    ctx.textAlign = 'center'
    ctx.fillText('JoysStay', 180, 105)
  }

  ctx.textAlign = 'right'
  ctx.fillStyle = C.goldSoft
  ctx.font = '700 14px Arial'
  ctx.fillText('BOOKING CONFIRMATION', 1176, 76)
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = '600 11px Arial'
  ctx.fillText('CONFIRMATION ID', 1176, 106)
  ctx.fillStyle = C.white
  ctx.font = '700 21px "Courier New", monospace'
  ctx.fillText(booking.id, 1176, 136)

  // Main card
  ctx.save()
  ctx.shadowColor = 'rgba(14,40,62,0.1)'
  ctx.shadowBlur = 34
  ctx.shadowOffsetY = 10
  fillRoundRect(ctx, 64, 226, 1112, 1400, 28, C.white)
  ctx.restore()

  // Success mark
  ctx.save()
  ctx.fillStyle = '#f7f3ec'
  ctx.beginPath()
  ctx.arc(620, 312, 43, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = C.goldSoft
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.strokeStyle = C.navy
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(600, 313)
  ctx.lineTo(614, 327)
  ctx.lineTo(641, 297)
  ctx.stroke()
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.fillStyle = C.gold
  ctx.font = '700 13px Arial'
  ctx.fillText('BOOKING CONFIRMED', 620, 396)
  ctx.fillStyle = C.navy
  ctx.font = '700 35px Georgia'
  ctx.fillText(
    `We can't wait to host you, ${guest.firstName || 'Guest'}!`,
    620,
    446,
  )
  drawWrapped(
    ctx,
    'Your stay at JoysStay is reserved. Keep your confirmation ID handy and present it at check-in.',
    620,
    482,
    760,
    23,
    { font: '400 14.5px Arial', color: C.muted, align: 'center', maxLines: 2 },
  )

  // Confirmation ID box
  fillRoundRect(ctx, 100, 544, 1040, 76, 16, '#f4f8f6')
  strokeRoundRect(ctx, 100, 544, 1040, 76, 16, '#e1e8e3')
  ctx.textAlign = 'left'
  ctx.fillStyle = C.muted
  ctx.font = '700 10.5px Arial'
  ctx.fillText('CONFIRMATION ID', 128, 575)
  ctx.fillStyle = C.ink
  ctx.font = '700 21px "Courier New", monospace'
  ctx.fillText(booking.id, 128, 602)

  fillRoundRect(ctx, 966, 566, 150, 32, 16, C.greenSoft)
  ctx.fillStyle = C.green
  ctx.font = '700 11px Arial'
  ctx.textAlign = 'center'
  ctx.fillText('CONFIRMED', 1041, 587)

  // Guest card
  fillRoundRect(ctx, 100, 648, 500, 238, 18, C.white)
  strokeRoundRect(ctx, 100, 648, 500, 238, 18, C.line)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.muted
  ctx.font = '700 10.5px Arial'
  ctx.fillText('LEAD GUEST', 128, 684)
  ctx.fillStyle = C.navy
  ctx.font = '700 23px Georgia'
  const guestNameEnd = drawWrapped(ctx, fullName || 'Guest', 128, 722, 440, 28, {
    font: '700 23px Georgia',
    color: C.navy,
    maxLines: 1,
  })
  let guestY = Math.max(756, guestNameEnd + 2)
  ctx.font = '400 13.5px Arial'
  ctx.fillStyle = C.ink
  ctx.fillText(`+91 ${booking.mobile || ''}`, 128, guestY)
  guestY += 28
  const emailEnd = drawWrapped(ctx, guest.email || '—', 128, guestY, 440, 20, {
    font: '400 13.5px Arial',
    color: C.ink,
    maxLines: 2,
  })
  guestY = Math.max(guestY + 28, emailEnd)
  ctx.font = '400 13.5px Arial'
  ctx.fillStyle = C.ink
  ctx.fillText(`Country/region: ${guest.country || '—'}`, 128, guestY)

  // Stay card
  fillRoundRect(ctx, 636, 648, 504, 238, 18, C.white)
  strokeRoundRect(ctx, 636, 648, 504, 238, 18, C.line)
  ctx.fillStyle = C.muted
  ctx.font = '700 10.5px Arial'
  ctx.fillText('STAY DETAILS', 664, 684)

  const hasRoomImage = drawCoverImage(ctx, roomImage, 664, 700, 108, 84, 12)
  const roomTextX = hasRoomImage ? 790 : 664
  const roomTextW = hasRoomImage ? 320 : 440
  const roomTitleEnd = drawWrapped(ctx, room?.name || 'Room', roomTextX, 726, roomTextW, 22, {
    font: '700 17px Georgia',
    color: C.navy,
    maxLines: 2,
  })
  ctx.fillStyle = C.muted
  ctx.font = '400 12px Arial'
  ctx.fillText(room?.bed || '', roomTextX, Math.max(750, roomTitleEnd + 2))

  ctx.strokeStyle = C.line
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(664, 804)
  ctx.lineTo(1112, 804)
  ctx.stroke()

  const col1X = 664
  const col2X = 896
  const infoRow = (label, value, x, y) => {
    ctx.fillStyle = C.muted
    ctx.font = '700 9.5px Arial'
    ctx.fillText(label.toUpperCase(), x, y)
    ctx.fillStyle = C.ink
    ctx.font = '600 12.5px Arial'
    ctx.fillText(value, x, y + 21)
  }
  infoRow('Check-in', formatLongDate(stay.checkIn), col1X, 836)
  infoRow('Check-out', formatLongDate(stay.checkOut), col2X, 836)
  infoRow('Nights', `${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'}`, col1X, 884)
  infoRow('Guests', formatGuestBreakdown(stay.guests), col2X, 884)

  // Payment card
  fillRoundRect(ctx, 100, 912, 1040, 190, 18, C.white)
  strokeRoundRect(ctx, 100, 912, 1040, 190, 18, C.line)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.muted
  ctx.font = '700 10.5px Arial'
  ctx.fillText('PAYMENT SUMMARY', 128, 948)

  let payY = 990
  payY = drawLabelValue(
    ctx,
    'Room charges',
    `${formatINR(room?.price || 0)} × ${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'}`,
    128,
    payY,
    748,
    300,
  )
  payY += 8
  payY = drawLabelValue(
    ctx,
    'Taxes & fees (12% GST)',
    formatINR(pricing.taxes),
    128,
    payY,
    748,
    200,
  )
  payY += 8
  drawLabelValue(
    ctx,
    'Payment method',
    booking.payment || 'Pay at check-in',
    128,
    payY,
    748,
    300,
  )

  // Total highlight box
  const totalGradient = ctx.createLinearGradient(780, 958, 1112, 1080)
  totalGradient.addColorStop(0, '#edf3fa')
  totalGradient.addColorStop(1, '#f7f3ec')
  fillRoundRect(ctx, 780, 958, 332, 120, 16, totalGradient)
  strokeRoundRect(ctx, 780, 958, 332, 120, 16, 'rgba(26,68,104,0.14)')
  ctx.textAlign = 'right'
  ctx.fillStyle = C.gold
  ctx.font = '700 10px Arial'
  ctx.fillText(
    payAtCheckIn ? 'TOTAL PAYABLE AT CHECK-IN' : 'TOTAL PAID',
    1088,
    990,
  )
  ctx.fillStyle = C.navy
  ctx.font = '700 32px Georgia'
  ctx.fillText(formatINR(pricing.total), 1088, 1034)
  ctx.fillStyle = C.muted
  ctx.font = '400 10px Arial'
  ctx.fillText('Includes 12% GST', 1088, 1058)

  // Important info card
  fillRoundRect(ctx, 100, 1128, 1040, 210, 18, C.white)
  strokeRoundRect(ctx, 100, 1128, 1040, 210, 18, C.line)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.muted
  ctx.font = '700 10.5px Arial'
  ctx.fillText('IMPORTANT INFORMATION', 128, 1164)

  let infoY = 1196
  infoY = drawBullet(
    ctx,
    'Check-in from 2:00 PM · Check-out until 11:00 AM.',
    128,
    infoY,
    960,
  )
  infoY = drawBullet(
    ctx,
    'Please present this confirmation and a valid government-issued photo ID at check-in.',
    128,
    infoY + 2,
    960,
  )
  infoY = drawBullet(
    ctx,
    'Free Wi-Fi, air conditioning and parking are included with every room.',
    128,
    infoY + 2,
    960,
  )
  drawBullet(
    ctx,
    'For assistance with this booking, call +91 98765 43210 or email hello@joysstay.com.',
    128,
    infoY + 2,
    960,
  )

  // Footer inside card
  ctx.strokeStyle = C.line
  ctx.beginPath()
  ctx.moveTo(100, 1480)
  ctx.lineTo(1140, 1480)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.fillStyle = C.navy
  ctx.font = '700 20px Georgia'
  ctx.fillText('Thank you for choosing JoysStay.', 620, 1532)
  ctx.fillStyle = C.muted
  ctx.font = '400 12px Arial'
  ctx.fillText(
    'Patturaikkal, Thrissur, Kerala, India · +91 98765 43210 · hello@joysstay.com',
    620,
    1562,
  )
  ctx.fillStyle = C.gold
  ctx.font = '600 10px Arial'
  ctx.fillText('COMFORT STAY ALWAYS', 620, 1590)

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
  const dataUrl = canvas.toDataURL('image/jpeg', 0.93)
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
