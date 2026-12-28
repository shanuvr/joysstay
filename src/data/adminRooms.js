import { ROOMS } from './rooms'

const ROOM_UNITS = [
  {
    id: 'room-101',
    number: '101',
    typeId: 'deluxe-room',
  },
  {
    id: 'room-102',
    number: '102',
    typeId: 'deluxe-room',
  },
  {
    id: 'room-103',
    number: '103',
    typeId: 'family-suite',
  },
  {
    id: 'room-104',
    number: '104',
    typeId: 'cottage-room',
  },
  {
    id: 'room-105',
    number: '105',
    typeId: 'cottage-room',
  },
]

export const ADMIN_ROOMS = ROOM_UNITS.map(({ id, number, typeId }) => {
  const type = ROOMS.find((room) => room.id === typeId) || {}
  return {
    id,
    number,
    roomTypeId: typeId,
    roomTypeName: type.name || 'Room',
    price: type.price || 0,
    bed: type.bed || 'Bed',
    guests: type.guests || '2 Guests',
    image: type.image || '',
    alt: type.alt || `${type.name || 'Room'} ${number}`,
  }
})

export const BOOKINGS_STORAGE_KEY = 'joysstay_bookings'

// Realistic static bookings centered around late Dec 2026 / early Jan 2027
// so selecting date ranges in Admin → Bookings immediately shows Booked vs Available rooms.
export const SAMPLE_BOOKINGS = [
  {
    id: 'JS-1041',
    mobile: '98470 11223',
    payment: 'Pay at check-in',
    createdAt: '2026-12-25T10:15:00Z',
    guest: {
      firstName: 'Ananya',
      lastName: 'Menon',
      email: 'ananya.menon@example.com',
      address: 'Indiranagar, Bengaluru',
      arrivalTime: '2:00 PM',
      requests: 'Quiet floor preferred',
    },
    stay: {
      room: { id: 'deluxe-room', name: 'Deluxe Room', price: 3500 },
      roomId: 'deluxe-room',
      checkIn: '2026-12-27',
      checkOut: '2026-12-30',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 10500, taxes: 1260, total: 11760 },
  },
  {
    id: 'JS-1042',
    mobile: '97450 33445',
    payment: 'Pay at check-in',
    createdAt: '2026-12-26T14:40:00Z',
    guest: {
      firstName: 'Rohit',
      lastName: 'Krishnan',
      email: 'rohit.k@example.com',
      address: 'Panampilly Nagar, Kochi',
      arrivalTime: '3:30 PM',
      requests: 'Extra pillow for child',
    },
    stay: {
      room: { id: 'family-suite', name: 'Family Suite', price: 5500 },
      roomId: 'family-suite',
      checkIn: '2026-12-28',
      checkOut: '2027-01-01',
      guests: { adults: 3, children: 1 },
    },
    pricing: { roomTotal: 22000, taxes: 2640, total: 24640 },
  },
  {
    id: 'JS-1043',
    mobile: '94460 55667',
    payment: 'Pay at check-in',
    createdAt: '2026-12-26T18:05:00Z',
    guest: {
      firstName: 'Meera',
      lastName: 'Nair',
      email: 'meera.nair@example.com',
      address: 'Punkunnam, Thrissur',
      arrivalTime: '1:00 PM',
      requests: '',
    },
    stay: {
      room: { id: 'cottage-room', name: 'Cottage Room', price: 4000 },
      roomId: 'cottage-room',
      checkIn: '2026-12-29',
      checkOut: '2027-01-02',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 16000, taxes: 1920, total: 17920 },
  },
  {
    id: 'JS-1044',
    mobile: '98950 77889',
    payment: 'Pay at check-in',
    createdAt: '2026-12-27T09:20:00Z',
    guest: {
      firstName: 'Arjun',
      lastName: 'Subramanian',
      email: 'arjun.s@example.com',
      address: 'Adyar, Chennai',
      arrivalTime: '4:00 PM',
      requests: 'Early morning coffee request',
    },
    stay: {
      room: { id: 'deluxe-room', name: 'Deluxe Room', price: 3500 },
      roomId: 'deluxe-room',
      checkIn: '2026-12-31',
      checkOut: '2027-01-03',
      guests: { adults: 2, children: 1 },
    },
    pricing: { roomTotal: 10500, taxes: 1260, total: 11760 },
  },
  {
    id: 'JS-1045',
    mobile: '98460 22334',
    payment: 'Pay at check-in',
    createdAt: '2026-12-27T16:50:00Z',
    guest: {
      firstName: 'Karthik',
      lastName: 'Varma',
      email: 'karthik.varma@example.com',
      address: 'Kowdiar, Trivandrum',
      arrivalTime: '12:30 PM',
      requests: 'Late check-out inquiry',
    },
    stay: {
      room: { id: 'cottage-room', name: 'Cottage Room', price: 4000 },
      roomId: 'cottage-room',
      checkIn: '2027-01-02',
      checkOut: '2027-01-05',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 12000, taxes: 1440, total: 13440 },
  },
  {
    id: 'JS-1046',
    mobile: '95670 99001',
    payment: 'Pay at check-in',
    createdAt: '2026-12-28T08:10:00Z',
    guest: {
      firstName: 'Divya',
      lastName: 'Joseph',
      email: 'divya.j@example.com',
      address: 'Edappally, Kochi',
      arrivalTime: '2:30 PM',
      requests: '',
    },
    stay: {
      room: { id: 'family-suite', name: 'Family Suite', price: 5500 },
      roomId: 'family-suite',
      checkIn: '2027-01-03',
      checkOut: '2027-01-06',
      guests: { adults: 4, children: 0 },
    },
    pricing: { roomTotal: 16500, taxes: 1980, total: 18480 },
  },
]
