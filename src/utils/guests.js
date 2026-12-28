  export function formatGuestsSummary({ adults, children }, compact = false) {
    const total = adults + children
    if (compact) {
        if (children === 0) {
          return `${adults} ${adults === 1 ? 'Adult' : 'Adults'}`
        }
        return `${total} Guests`
      }

      const parts = [`${adults} ${adults === 1 ? 'Adult' : 'Adults'}`]
      if (children > 0) {
        parts.push(`${children} ${children === 1 ? 'Child' : 'Children'}`)
      }
      return parts.join(', ')
    }
