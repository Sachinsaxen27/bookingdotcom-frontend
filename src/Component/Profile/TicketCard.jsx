import { Tilt } from './ui'

const stamp = { confirmed: 'border-emerald-600 text-emerald-700', pending: 'border-amber-600 text-amber-700', failed: 'border-red-600 text-red-700', cancelled: 'border-slate-500 text-slate-600' }
const icons = { bus: '🚌', train: '🚆', aeroplane: '✈️' }

export default function TicketCard({ ticket: x, children }) {
  return (
    <Tilt max={4}>
      <article className="flex flex-col overflow-hidden rounded-3xl bg-white text-slate-900 shadow-2xl shadow-blue-950/20 md:flex-row">
        <div className="flex-1 p-5 sm:p-6">
          <p className="flex flex-wrap justify-between gap-2 text-sm text-slate-600">
            <span><b className="text-slate-900">{x.operator}</b>, {x.type}</span><span>PNR {x.id}</span>
          </p>
          <div className="mt-4 flex items-end gap-3">
            <div><h3 className="text-xl font-black sm:text-3xl">{x.from}</h3><p>{x.dep}</p></div>
            <div className="relative mb-2 min-w-12 flex-1 text-center text-xs">
              <span className="text-xl">{icons[x.mode]}</span>
              <div className="border-t-2 border-dashed border-blue-500" />{x.duration}
            </div>
            <div className="text-right"><h3 className="text-xl font-black sm:text-3xl">{x.to}</h3><p>{x.arr}</p></div>
          </div>
          <p className="mt-3 text-sm text-slate-600">{new Date(x.date + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
        </div>
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-slate-300 bg-gradient-to-br from-sky-50 to-blue-100 p-5 md:w-52 md:flex-col md:justify-center md:border-l-2 md:border-t-0">
          <span className={`-rotate-6 rounded-lg border-4 border-double px-3 py-1 font-black capitalize ${stamp[x.status]}`}>{x.status}</span>
          <b className="text-2xl">₹{x.amount.toLocaleString('en-IN')}</b>
          {children}
        </div>
      </article>
    </Tilt>
  )
}
