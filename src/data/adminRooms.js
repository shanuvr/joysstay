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
