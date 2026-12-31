import { ROOMS } from './rooms'

// 1-to-1 mapping for all 5 real room folders (101–105)
const ROOM_UNITS = [
  { id: 'room-101', number: '101', typeId: 'deluxe-room' },
  { id: 'room-102', number: '102', typeId: 'family-suite' },
  { id: 'room-103', number: '103', typeId: 'cottage-room' },
  { id: 'room-104', number: '104', typeId: 'executive-deluxe' },
  { id: 'room-105', number: '105', typeId: 'studio-kitchenette' },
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
    guests: type.guests || '2 Adults',
    image: type.image || '',
    alt: type.alt || `${type.name || 'Room'} ${number}`,
  }
})

export const BOOKINGS_STORAGE_KEY = 'joysstay_bookings'

// Realistic static bookings across all 5 room types around late Dec 2026 / early Jan 2027
const BASE_SAMPLE_BOOKINGS = [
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
      room: { id: 'deluxe-room', name: '1 Bedroom Deluxe', price: 1615 },
      roomId: 'deluxe-room',
      checkIn: '2026-12-27',
      checkOut: '2026-12-30',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 4845, taxes: 581, total: 5426 },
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
      requests: 'Extra pillow requested',
    },
    stay: {
      room: { id: 'family-suite', name: '1 Bedroom Superior', price: 1710 },
      roomId: 'family-suite',
      checkIn: '2026-12-28',
      checkOut: '2027-01-01',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 6840, taxes: 821, total: 7661 },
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
      room: { id: 'cottage-room', name: 'Standard Room', price: 1884 },
      roomId: 'cottage-room',
      checkIn: '2026-12-29',
      checkOut: '2027-01-02',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 7536, taxes: 904, total: 8440 },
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
      room: { id: 'executive-deluxe', name: '1 Bedroom Deluxe', price: 2490 },
      roomId: 'executive-deluxe',
      checkIn: '2026-12-30',
      checkOut: '2027-01-02',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 7470, taxes: 896, total: 8366 },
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
      requests: 'Long stay kitchenette setup',
    },
    stay: {
      room: { id: 'studio-kitchenette', name: 'Family Room', price: 2566 },
      roomId: 'studio-kitchenette',
      checkIn: '2027-01-01',
      checkOut: '2027-01-05',
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal: 10264, taxes: 1232, total: 11496 },
  },
]

const EXTRA_BOOKING_SEEDS = [
  { id: 'JS-1101', firstName: 'Diya', lastName: 'Ramesh', email: 'diya.ramesh@example.com', mobile: '98471 20301', typeId: 'deluxe-room', checkIn: '2026-12-03', checkOut: '2026-12-06' },
  { id: 'JS-1102', firstName: 'Vihaan', lastName: 'Patel', email: 'vihaan.patel@example.com', mobile: '99201 11452', typeId: 'deluxe-room', checkIn: '2026-12-12', checkOut: '2026-12-15' },
  { id: 'JS-1103', firstName: 'Nisha', lastName: 'Joseph', email: 'nisha.joseph@example.com', mobile: '97442 60817', typeId: 'deluxe-room', checkIn: '2026-12-30', checkOut: '2027-01-02' },
  { id: 'JS-1104', firstName: 'Rohan', lastName: 'Pillai', email: 'rohan.pillai@example.com', mobile: '98456 73390', typeId: 'deluxe-room', checkIn: '2027-01-06', checkOut: '2027-01-09' },

  { id: 'JS-1105', firstName: 'Kavya', lastName: 'Iyer', email: 'kavya.iyer@example.com', mobile: '98840 15523', typeId: 'family-suite', checkIn: '2026-12-05', checkOut: '2026-12-08' },
  { id: 'JS-1106', firstName: 'Aditya', lastName: 'Menon', email: 'aditya.menon@example.com', mobile: '95390 44718', typeId: 'family-suite', checkIn: '2026-12-14', checkOut: '2026-12-17' },
  { id: 'JS-1107', firstName: 'Sneha', lastName: 'Reddy', email: 'sneha.reddy@example.com', mobile: '97050 82164', typeId: 'family-suite', checkIn: '2026-12-21', checkOut: '2026-12-24' },
  { id: 'JS-1108', firstName: 'Farhan', lastName: 'Ali', email: 'farhan.ali@example.com', mobile: '98470 91238', typeId: 'family-suite', checkIn: '2027-01-03', checkOut: '2027-01-06' },
  { id: 'JS-1109', firstName: 'Devika', lastName: 'Nambiar', email: 'devika.nambiar@example.com', mobile: '99470 26631', typeId: 'family-suite', checkIn: '2027-01-12', checkOut: '2027-01-15' },

  { id: 'JS-1110', firstName: 'Lakshmi', lastName: 'Prasad', email: 'lakshmi.prasad@example.com', mobile: '94460 38821', typeId: 'cottage-room', checkIn: '2026-12-02', checkOut: '2026-12-05' },
  { id: 'JS-1111', firstName: 'Sandeep', lastName: 'Rao', email: 'sandeep.rao@example.com', mobile: '98450 71149', typeId: 'cottage-room', checkIn: '2026-12-10', checkOut: '2026-12-13' },
  { id: 'JS-1112', firstName: 'Priya', lastName: 'Thomas', email: 'priya.thomas@example.com', mobile: '97445 50382', typeId: 'cottage-room', checkIn: '2026-12-18', checkOut: '2026-12-21' },
  { id: 'JS-1113', firstName: 'Nikhil', lastName: 'Das', email: 'nikhil.das@example.com', mobile: '98950 34417', typeId: 'cottage-room', checkIn: '2027-01-04', checkOut: '2027-01-07' },
  { id: 'JS-1114', firstName: 'Anjali', lastName: 'Krishnan', email: 'anjali.krishnan@example.com', mobile: '98460 12293', typeId: 'cottage-room', checkIn: '2027-01-14', checkOut: '2027-01-17' },

  { id: 'JS-1115', firstName: 'Gaurav', lastName: 'Sharma', email: 'gaurav.sharma@example.com', mobile: '98200 66714', typeId: 'executive-deluxe', checkIn: '2026-12-06', checkOut: '2026-12-09' },
  { id: 'JS-1116', firstName: 'Ishita', lastName: 'Bose', email: 'ishita.bose@example.com', mobile: '98310 43905', typeId: 'executive-deluxe', checkIn: '2026-12-13', checkOut: '2026-12-16' },
  { id: 'JS-1117', firstName: 'Manoj', lastName: 'Kumar', email: 'manoj.kumar@example.com', mobile: '99440 77218', typeId: 'executive-deluxe', checkIn: '2026-12-22', checkOut: '2026-12-25' },
  { id: 'JS-1118', firstName: 'Riya', lastName: 'Sen', email: 'riya.sen@example.com', mobile: '98300 52916', typeId: 'executive-deluxe', checkIn: '2027-01-03', checkOut: '2027-01-06' },
  { id: 'JS-1119', firstName: 'Aravind', lastName: 'Swamy', email: 'aravind.swamy@example.com', mobile: '98400 81473', typeId: 'executive-deluxe', checkIn: '2027-01-10', checkOut: '2027-01-13' },

  { id: 'JS-1120', firstName: 'Neha', lastName: 'Gupta', email: 'neha.gupta@example.com', mobile: '98730 15584', typeId: 'studio-kitchenette', checkIn: '2026-12-04', checkOut: '2026-12-07' },
  { id: 'JS-1121', firstName: 'Sameer', lastName: 'Khan', email: 'sameer.khan@example.com', mobile: '98210 90346', typeId: 'studio-kitchenette', checkIn: '2026-12-11', checkOut: '2026-12-14' },
  { id: 'JS-1122', firstName: 'Bhavana', lastName: 'Shetty', email: 'bhavana.shetty@example.com', mobile: '98440 27913', typeId: 'studio-kitchenette', checkIn: '2026-12-19', checkOut: '2026-12-22' },
  { id: 'JS-1123', firstName: 'Harish', lastName: 'Kumar', email: 'harish.kumar@example.com', mobile: '97400 63825', typeId: 'studio-kitchenette', checkIn: '2026-12-26', checkOut: '2026-12-29' },
  { id: 'JS-1124', firstName: 'Shruti', lastName: 'Desai', email: 'shruti.desai@example.com', mobile: '98860 74190', typeId: 'studio-kitchenette', checkIn: '2027-01-07', checkOut: '2027-01-10' },
  { id: 'JS-1125', firstName: 'Varun', lastName: 'Joshi', email: 'varun.joshi@example.com', mobile: '98450 49027', typeId: 'studio-kitchenette', checkIn: '2027-02-02', checkOut: '2027-02-05' },
]

const EXTRA_SAMPLE_BOOKINGS = EXTRA_BOOKING_SEEDS.map((seed) => {
  const room = ADMIN_ROOMS.find((item) => item.roomTypeId === seed.typeId)
  const nights = Math.round(
    (new Date(`${seed.checkOut}T00:00:00Z`) -
      new Date(`${seed.checkIn}T00:00:00Z`)) /
      86400000,
  )
  const roomTotal = (room?.price || 0) * Math.max(1, nights)
  const taxes = Math.round(roomTotal * 0.12)

  return {
    id: seed.id,
    mobile: seed.mobile,
    payment: 'Pay at check-in',
    createdAt: `${seed.checkIn}T09:30:00Z`,
    guest: {
      firstName: seed.firstName,
      lastName: seed.lastName,
      email: seed.email,
      address: '',
      arrivalTime: '2:00 PM',
      requests: '',
    },
    stay: {
      room: {
        id: seed.typeId,
        name: room?.roomTypeName || 'Room',
        price: room?.price || 0,
      },
      roomId: seed.typeId,
      checkIn: seed.checkIn,
      checkOut: seed.checkOut,
      guests: { adults: 2, children: 0 },
    },
    pricing: { roomTotal, taxes, total: roomTotal + taxes },
  }
})

export const SAMPLE_BOOKINGS = [
  ...BASE_SAMPLE_BOOKINGS,
  ...EXTRA_SAMPLE_BOOKINGS,
]
