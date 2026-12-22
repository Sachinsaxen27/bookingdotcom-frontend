import { useContext, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import BookingAPIState from '../../Context/BookingAPIState'

// EXAMPLE rules: keep these the same as your server
const RULES = [
  { hours: 24, percent: 90, text: 'More than 24 hours before departure' },
  { hours: 12, percent: 50, text: '12 to 24 hours before departure' },
  { hours: 0, percent: 0, text: 'Less than 12 hours before departure' },
]

const hoursLeft = ({ date, dep }) => {
  const time = /^\d{2}:\d{2}$/.test(dep) ? dep : '00:00'
  return (new Date(`${date}T${time}:00+05:30`) - Date.now()) / 3600000
}

function CancelDialog({ ticket, onClose }) {
  const { cancelTicket } = useContext(BookingAPIState)
  const ref = useRef(null)
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])

  const rule = RULES.find((r) => hoursLeft(ticket) > r.hours)
  const refund = Math.round((ticket.amount || 0) * (rule?.percent || 0)) / 100

  const confirm = async () => {
    setBusy(true)
    setError('')
    const result = await cancelTicket(ticket.id)
    if (!result) {
      setBusy(false)
      return setError('The ticket could not be cancelled. Please try again.')
    }
    toast.success(`Ticket ${ticket.id} cancelled. Refund: ₹${result.refundAmount ?? 0}`)
    onClose()
  }

  return (
    <dialog ref={ref} onClose={onClose} onCancel={(e) => busy && e.preventDefault()}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-5 text-slate-900 backdrop:bg-slate-900/60">
      <h3 className="text-xl font-black">Cancel ticket {ticket.id}?</h3>
      <p className="text-sm text-slate-600">{ticket.from} to {ticket.to}, {ticket.date} at {ticket.dep}</p>

      <ul className="mt-4 space-y-2 text-sm">
        {RULES.map((r) => (
          <li key={r.hours} className={`flex justify-between gap-3 rounded-xl p-3 ${r === rule ? 'bg-amber-100 font-bold' : 'bg-slate-100'}`}>
            <span>{r.text}</span><span className="shrink-0">{r.percent}% refund</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-bold">Estimated refund: ₹{refund.toLocaleString('en-IN')}</p>
      <p className="text-xs text-slate-600">A cancelled ticket cannot be restored.</p>

      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        I have read the refund rules
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}

      <div className="mt-4 flex justify-end gap-2">
        <button type="button" disabled={busy} onClick={onClose} className="rounded-xl border px-4 py-2 font-bold">Keep ticket</button>
        <button type="button" disabled={!agreed || busy} onClick={confirm} className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white disabled:opacity-50">
          {busy ? 'Cancelling…' : 'Confirm cancel'}
        </button>
      </div>
    </dialog>
  )
}

export default function CancelTicket({ ticket }) {
  const [open, setOpen] = useState(false)
  if (hoursLeft(ticket) <= 0) return null // bus has already left

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-xl border-2 border-red-700 px-4 py-2 font-bold text-red-700">
        Cancel ticket
      </button>
      {open && <CancelDialog ticket={ticket} onClose={() => setOpen(false)} />}
    </>
  )
}