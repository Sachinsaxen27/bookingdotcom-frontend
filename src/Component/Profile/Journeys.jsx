import { useContext } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { card, button } from './ui'
import TicketCard from './TicketCard'
import CancleTicket from './CancleTicket'

export default function Journeys({ tickets, past, onBookAgain }) {
  const { setOpenTab, setDistanceTimeDate, rateTicket } = useContext(BookingAPIState)
  const again = x => {
    setOpenTab(x.mode)
    setDistanceTimeDate(d => ({ ...d, from: x.from, to: x.to }))
    onBookAgain?.()
  }

  if (!tickets.length) return <p className={card}>{past ? 'No past journeys yet. Completed trips appear here.' : 'No upcoming trips. Book one to see it here.'}</p>

  return tickets.map(x => (
    <TicketCard key={x.id} ticket={x}>
      {past ? (
        <>
          <div aria-label="Rate this trip">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} aria-label={`${n} stars`} onClick={() => rateTicket(x.id, n)}
                className={`text-2xl transition hover:scale-125 ${n <= x.rating ? 'text-amber-500' : 'text-slate-400'}`}>★</button>
            ))}
          </div>
          <button className={button} onClick={() => again(x)}>Book again</button>
        </>
      ) : (
        <CancleTicket ticket={x} />
      )}
    </TicketCard>
  ))
}