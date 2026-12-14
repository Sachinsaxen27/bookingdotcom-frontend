import { useContext, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { card, button } from './ui'
import TicketCard from './TicketCard'

export default function Tickets({ tickets }) {
  const { repayTicket } = useContext(BookingAPIState)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const repay = async id => {
    setBusy(id)
    const res = await repayTicket(id)
    if (res?.paymentUrl) return window.location.assign(res.paymentUrl)
    if (res) setNotice(res.message || 'Payment started.')
    setBusy('')
  }

  return (
    <>
      {notice && <p role="status" className={card}>{notice}</p>}
      {!tickets.length && <p className={card}>No tickets here.</p>}
      {tickets.map(x => (
        <TicketCard key={x.id} ticket={x}>
          {x.mode === 'bus' && ['failed', 'pending'].includes(x.status) && x.reason === 'payment' && (
            <button className={button} disabled={busy === x.id} onClick={() => repay(x.id)}>
              {busy === x.id ? 'Opening…' : 'Pay again'}
            </button>
          )}
        </TicketCard>
      ))}
    </>
  )
}
