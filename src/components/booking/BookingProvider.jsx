import { useCallback, useMemo, useState } from 'react'
import { BookingContext } from '../../context/booking-context'
import BookingDialog from './BookingDialog'

export default function BookingProvider({ children }) {
  const [session, setSession] = useState(null)

  const openBooking = useCallback((initial = {}) => {
    setSession({ id: Date.now(), initial })
  }, [])

  const closeBooking = useCallback(() => {
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({ openBooking, closeBooking }),
    [openBooking, closeBooking],
  )

  return (
    <BookingContext.Provider value={value}>
      {children}
      {session && (
        <BookingDialog
          key={session.id}
          initial={session.initial}
          onClose={closeBooking}
        />
      )}
    </BookingContext.Provider>
  )
}
