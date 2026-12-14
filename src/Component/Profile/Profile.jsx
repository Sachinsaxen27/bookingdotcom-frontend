// import { useContext, useState } from 'react'
// import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
// import BookingAPIState from '../../Context/BookingAPIState'
// import { Status } from './ui'
// import PersonalDetails from './PersonalDetails'
// import Passengers from './Passengers'
// import Journeys from './Journeys'
// import Tickets from './Tickets'

// const groups = {
//   Journeys: { upcoming: 'Upcoming', past: 'Past journeys' },
//   Tickets: { pending: 'Pending payment', confirmed: 'Confirmed', failed: 'Failed', cancelled: 'Cancelled' },
//   Account: { details: 'Personal details', passengers: 'Passengers' },
// }
// const titles = Object.assign({}, ...Object.values(groups))
// const modes = [['bus', '🚌 Bus'], ['train', '🚆 Train'], ['aeroplane', '✈️ Aeroplane']]
// const GOAL = 6 // completed trips needed for the Nomad tier

// const loop = (duration, ease = 'linear') => ({ duration, ease, repeat: Infinity })

// function Wheel({ x, y = 72, r = 11 }) {
//   const still = useReducedMotion()
//   return (
//     <motion.g animate={still ? {} : { rotate: 360 }} transition={loop(1.4)}>
//       <circle cx={x} cy={y} r={r} fill="#111827" />
//       <circle cx={x} cy={y} r={r * 0.55} fill="#cbd5e1" />
//       <path d={`M${x - r * 0.5} ${y}h${r}M${x} ${y - r * 0.5}v${r}`} stroke="#475569" strokeWidth="2" />
//     </motion.g>
//   )
// }

// const Bus = () => (
//   <>
//     <rect x="12" y="16" width="208" height="54" rx="12" fill="#dc2626" />
//     <path d="M196 16h10q16 2 18 28v18q0 8-10 8h-18z" fill="#b91c1c" />
//     {[22, 52, 82, 112, 142].map(x => <rect key={x} x={x} y="24" width="26" height="20" rx="3" fill="#bae6fd" />)}
//     <path d="M176 24h30q10 3 12 24h-42z" fill="#e0f2fe" />
//     <path d="M12 52h212" stroke="#fde047" strokeWidth="4" />
//     <rect x="218" y="56" width="7" height="8" rx="2" fill="#fef08a" />
//     <rect x="12" y="54" width="5" height="10" fill="#7f1d1d" />
//     <Wheel x={52} /><Wheel x={180} />
//   </>
// )

// const Train = () => (
//   <>
//     {[0, 82].map(x => (
//       <g key={x} transform={`translate(${x} 0)`}>
//         <rect x="4" y="22" width="76" height="48" rx="5" fill="#1d4ed8" />
//         {[11, 34, 57].map(w => <rect key={w} x={w} y="30" width="17" height="17" rx="3" fill="#dbeafe" />)}
//         <path d="M4 56h76" stroke="#f8fafc" strokeWidth="4" />
//         <Wheel x={20} r={7} y={75} /><Wheel x={64} r={7} y={75} />
//       </g>
//     ))}
//     <path d="M168 22h34q30 6 36 40q0 8-10 8h-60z" fill="#ea580c" />
//     <path d="M194 29h10q16 5 21 20h-31z" fill="#dbeafe" />
//     <path d="M168 56h68" stroke="#f8fafc" strokeWidth="4" />
//     <circle cx="231" cy="62" r="3" fill="#fef08a" />
//     <Wheel x={182} r={7} y={75} /><Wheel x={218} r={7} y={75} />
//   </>
// )

// const Plane = () => (
//   <>
//     <path d="M6 46h50" stroke="#fff" strokeWidth="3" strokeDasharray="14 7" opacity=".7" />
//     <path d="M66 42L58 8h16l30 32z" fill="#2563eb" />
//     <path d="M62 42q4-6 20-6h112q32 2 40 18q-8 10-36 10H96q-28-4-34-22z" fill="#f8fafc" />
//     <path d="M200 40q18 3 24 11h-22z" fill="#1e3a8a" />
//     {[100, 114, 128, 142, 156, 170, 184].map(x => <circle key={x} cx={x} cy="47" r="3.5" fill="#60a5fa" />)}
//     <path d="M128 54h38l-42 32h-18z" fill="#94a3b8" />
//     <rect x="132" y="62" width="30" height="13" rx="6" fill="#475569" />
//     <path d="M70 48l-20 10h16l22-8z" fill="#cbd5e1" />
//   </>
// )

// const rides = { bus: [Bus, 14], train: [Train, 16], aeroplane: [Plane, 12] } // seconds per crossing: higher is slower
// const ground = {
//   bus: 'h-4 bg-slate-800 bg-[linear-gradient(90deg,#fde047_50%,transparent_50%)] bg-[length:48px_2px] bg-repeat-x bg-center',
//   train: 'h-3 border-t-4 border-slate-300 bg-[repeating-linear-gradient(90deg,#78350f_0_8px,transparent_8px_24px)]',
// }

// function Scene({ mode }) {
//   const still = useReducedMotion()
//   const [Vehicle, duration] = rides[mode] || rides.bus
//   const flying = mode === 'aeroplane'
//   return (
//     <div aria-hidden="true" className="relative mt-4 h-32 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-400 to-sky-100">
//       {[['10%', 12, 16], ['45%', 40, 24], ['75%', 8, 20]].map(([left, top, time]) => (
//         <motion.div key={left} className="absolute h-5 w-20 rounded-full bg-white/80 blur-[2px]" style={{ left, top }}
//           animate={still ? {} : { x: [120, -240] }} transition={loop(time)} />
//       ))}
//       <motion.div key={mode} className={`absolute w-40 sm:w-60 ${flying ? 'top-4' : 'bottom-2'}`}
//         initial={{ left: '-240px' }} animate={{ left: still ? '30%' : '100%' }}
//         transition={still ? { duration: 0 } : loop(duration)}>
//         <motion.svg viewBox="0 0 240 90" className="w-full drop-shadow-lg"
//           animate={still ? {} : { y: flying ? [0, -7, 0] : [0, -1.5, 0] }}
//           transition={loop(flying ? 2 : 0.35, 'easeInOut')}>
//           <Vehicle />
//         </motion.svg>
//       </motion.div>
//       {!flying && (
//         <motion.div className={`absolute inset-x-0 bottom-0 ${ground[mode] || ground.bus}`}
//           animate={still ? {} : { backgroundPositionX: ['0px', '-48px'] }} transition={loop(0.9)} />
//       )}
//     </div>
//   )
// }

// export default function Profile({ background, onBookAgain }) {
//   const { OpenTab, setOpenTab, profile, tickets, apiError } = useContext(BookingAPIState)
//   const [page, setPage] = useState('upcoming')
//   const user = { data: profile, error: apiError }
//   const trips = { data: tickets, error: apiError }

//   const today = new Date().toLocaleDateString('en-CA')
//   const all = [...(trips.data || [])].sort((a, b) => b.date.localeCompare(a.date))
//   const mine = all.filter(x => x.mode === OpenTab)
//   const lists = {
//     upcoming: mine.filter(x => x.status === 'confirmed' && x.date >= today).reverse(),
//     past: mine.filter(x => x.status === 'confirmed' && x.date < today),
//   }
//   Object.keys(groups.Tickets).forEach(s => { lists[s] = mine.filter(x => x.status === s) })

//   const done = all.filter(x => x.status === 'confirmed' && x.date < today).length
//   const spent = mine.filter(x => x.status === 'confirmed').reduce((sum, x) => sum + x.amount, 0)
//   const progress = Math.min(done / GOAL, 1) * 100
//   const name = user.data?.name || 'Traveller'
//   const stats = [['Trips completed', lists.past.length], ['Upcoming', lists.upcoming.length], ['Awaiting payment', lists.pending.length], ['Total spent', `₹${spent.toLocaleString('en-IN')}`]]

//   return (
//     <MotionConfig reducedMotion="user">
//       <main className="min-h-screen bg-gradient-to-b from-sky-200 to-slate-300 bg-cover bg-center bg-fixed pb-6 text-slate-900"
//         style={background ? { backgroundImage: `url(${background})` } : undefined}>
//         {/* full-width header in the navbar colours, pulled up under its ridge */}
//         <div className="relative z-0 -mt-8 rounded-b-[2rem] bg-[linear-gradient(90deg,#1f1c3a,#342a5e,#1e2f5c)] px-3 pb-6 pt-14 text-white shadow-2xl shadow-blue-950/30 sm:px-6">
//           <div className="mx-auto max-w-6xl">
//             <header className="flex flex-wrap items-center gap-4">
//               <motion.div initial={{ rotateY: -180 }} animate={{ rotateY: 0 }} transition={{ duration: 0.9 }}
//                 className="grid size-20 place-items-center rounded-3xl bg-white text-3xl font-black text-blue-950">
//                 {name.split(' ').map(w => w[0]).join('').slice(0, 2)}
//               </motion.div>
//               <div className="min-w-0 flex-1 break-words">
//                 <h1 className="text-3xl font-black sm:text-5xl">{name}</h1>
//                 <p className="text-sm text-sky-100">{user.data?.email} <span className="ml-3">{user.data?.phone}</span></p>
//                 {user.data?.memberSince && <p className="text-sm text-sky-100">Member since {user.data.memberSince}</p>}
//               </div>
//               <div className="flex flex-wrap gap-1 rounded-2xl bg-white/15 p-1">
//                 {modes.map(([key, label]) => (
//                   <button key={key} aria-pressed={OpenTab === key} onClick={() => setOpenTab(key)}
//                     className={`rounded-xl px-3 py-2 font-bold ${OpenTab === key ? 'bg-white text-blue-950' : ''}`}>{label}</button>
//                 ))}
//               </div>
//             </header>
//             <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
//               {stats.map(([label, value]) => (
//                 <div key={label} className="rounded-2xl border border-white/20 bg-white/10 p-4">
//                   <b className="text-2xl sm:text-3xl">{value}</b><p className="text-sm text-sky-100">{label}</p>
//                 </div>
//               ))}
//             </div>
//             <p className="mt-6 text-sm">{done < GOAL ? `Voyager: ${GOAL - done} more trips to Nomad` : 'You’ve reached Nomad'}</p>
//             <div className="mt-2 h-1 rounded bg-white/25">
//               <motion.div className="h-full rounded bg-amber-300" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1.6 }} />
//             </div>
//             <Scene mode={OpenTab} />
//           </div>
//         </div>

//         <div className="mx-auto mt-6 max-w-6xl px-3 sm:px-6">

//           <div className="grid items-start gap-5 lg:grid-cols-[15rem_1fr]">
//             <nav className="flex gap-4 overflow-x-auto rounded-3xl bg-white/90 p-3 shadow-xl backdrop-blur-xl lg:sticky lg:top-4 lg:flex-col">
//               {Object.entries(groups).map(([group, items]) => (
//                 <div key={group} className="flex shrink-0 items-center gap-1 lg:flex-col lg:items-stretch">
//                   <p className="hidden px-3 text-sm font-bold text-slate-500 lg:block">{group}</p>
//                   {Object.entries(items).map(([key, label]) => (
//                     <button key={key} aria-current={page === key ? 'page' : undefined} onClick={() => setPage(key)}
//                       className={`relative isolate flex shrink-0 justify-between gap-3 rounded-xl px-3 py-2.5 text-left font-bold ${page === key ? 'text-white' : 'hover:bg-blue-50'}`}>
//                       {page === key && <motion.span layoutId="active" className="absolute inset-0 -z-10 rounded-xl bg-blue-800" />}
//                       {label}{lists[key] && <span>{lists[key].length}</span>}
//                     </button>
//                   ))}
//                 </div>
//               ))}
//             </nav>

//             <AnimatePresence mode="wait">
//               <motion.section key={page} className="min-w-0 space-y-5" initial={{ opacity: 0, rotateX: -12, y: 20 }}
//                 animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
//                 <h2 className="inline-block rounded-2xl bg-white/90 px-5 py-2 text-2xl font-black shadow-lg">{titles[page]}</h2>
//                 {page === 'passengers' ? <Passengers />
//                   : page === 'details' ? (
//                     <><Status {...user} />{user.data && <PersonalDetails />}</>
//                   ) : (
//                     <>
//                       <Status {...trips} />
//                       {trips.data && (groups.Journeys[page]
//                         ? <Journeys tickets={lists[page]} past={page === 'past'} onBookAgain={onBookAgain} />
//                         : <Tickets tickets={lists[page]} />)}
//                     </>
//                   )}
//               </motion.section>
//             </AnimatePresence>
//           </div>
//         </div>
//       </main>
//     </MotionConfig>
//   )
// }
import { useContext, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import BookingAPIState from '../../Context/BookingAPIState'
import { Status, Tilt } from './ui'
import PersonalDetails from './PersonalDetails'
import Passengers from './Passengers'
import Journeys from './Journeys'
import Tickets from './Tickets'

const groups = {
  Journeys: { upcoming: 'Upcoming', past: 'Past journeys' },
  Tickets: { pending: 'Pending payment', confirmed: 'Confirmed', failed: 'Failed', cancelled: 'Cancelled' },
  Account: { details: 'Personal details', passengers: 'Passengers' },
}
const titles = Object.assign({}, ...Object.values(groups))
const modes = [['bus', '🚌 Bus'], ['train', '🚆 Train'], ['aeroplane', '✈️ Aeroplane']]
const GOAL = 6 // completed trips needed for the Nomad tier

const loop = (duration, ease = 'linear') => ({ duration, ease, repeat: Infinity })

function Wheel({ x, y = 72, r = 11 }) {
  const still = useReducedMotion()
  return (
    <motion.g animate={still ? {} : { rotate: 360 }} transition={loop(1.4)}>
      <circle cx={x} cy={y} r={r} fill="#111827" />
      <circle cx={x} cy={y} r={r * 0.55} fill="#cbd5e1" />
      <path d={`M${x - r * 0.5} ${y}h${r}M${x} ${y - r * 0.5}v${r}`} stroke="#475569" strokeWidth="2" />
    </motion.g>
  )
}

const Bus = () => (
  <>
    <rect x="12" y="16" width="208" height="54" rx="12" fill="#dc2626" />
    <path d="M196 16h10q16 2 18 28v18q0 8-10 8h-18z" fill="#b91c1c" />
    {[22, 52, 82, 112, 142].map(x => <rect key={x} x={x} y="24" width="26" height="20" rx="3" fill="#bae6fd" />)}
    <path d="M176 24h30q10 3 12 24h-42z" fill="#e0f2fe" />
    <path d="M12 52h212" stroke="#fde047" strokeWidth="4" />
    <rect x="218" y="56" width="7" height="8" rx="2" fill="#fef08a" />
    <rect x="12" y="54" width="5" height="10" fill="#7f1d1d" />
    <Wheel x={52} /><Wheel x={180} />
  </>
)

const Train = () => (
  <>
    {[0, 82].map(x => (
      <g key={x} transform={`translate(${x} 0)`}>
        <rect x="4" y="22" width="76" height="48" rx="5" fill="#1d4ed8" />
        {[11, 34, 57].map(w => <rect key={w} x={w} y="30" width="17" height="17" rx="3" fill="#dbeafe" />)}
        <path d="M4 56h76" stroke="#f8fafc" strokeWidth="4" />
        <Wheel x={20} r={7} y={75} /><Wheel x={64} r={7} y={75} />
      </g>
    ))}
    <path d="M168 22h34q30 6 36 40q0 8-10 8h-60z" fill="#ea580c" />
    <path d="M194 29h10q16 5 21 20h-31z" fill="#dbeafe" />
    <path d="M168 56h68" stroke="#f8fafc" strokeWidth="4" />
    <circle cx="231" cy="62" r="3" fill="#fef08a" />
    <Wheel x={182} r={7} y={75} /><Wheel x={218} r={7} y={75} />
  </>
)

const Plane = () => (
  <>
    <path d="M6 46h50" stroke="#fff" strokeWidth="3" strokeDasharray="14 7" opacity=".7" />
    <path d="M66 42L58 8h16l30 32z" fill="#2563eb" />
    <path d="M62 42q4-6 20-6h112q32 2 40 18q-8 10-36 10H96q-28-4-34-22z" fill="#f8fafc" />
    <path d="M200 40q18 3 24 11h-22z" fill="#1e3a8a" />
    {[100, 114, 128, 142, 156, 170, 184].map(x => <circle key={x} cx={x} cy="47" r="3.5" fill="#60a5fa" />)}
    <path d="M128 54h38l-42 32h-18z" fill="#94a3b8" />
    <rect x="132" y="62" width="30" height="13" rx="6" fill="#475569" />
    <path d="M70 48l-20 10h16l22-8z" fill="#cbd5e1" />
  </>
)

const rides = { bus: [Bus, 14], train: [Train, 16], aeroplane: [Plane, 12] } // seconds per crossing: higher is slower
const ground = {
  bus: 'h-4 bg-slate-800 bg-[linear-gradient(90deg,#fde047_50%,transparent_50%)] bg-[length:48px_2px] bg-repeat-x bg-center',
  train: 'h-3 border-t-4 border-slate-300 bg-[repeating-linear-gradient(90deg,#78350f_0_8px,transparent_8px_24px)]',
}

function Scene({ mode }) {
  const still = useReducedMotion()
  const [Vehicle, duration] = rides[mode] || rides.bus
  const flying = mode === 'aeroplane'
  return (
    <div aria-hidden="true" className="relative mt-4 h-32 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-400 to-sky-100">
      {[['10%', 12, 16], ['45%', 40, 24], ['75%', 8, 20]].map(([left, top, time]) => (
        <motion.div key={left} className="absolute h-5 w-20 rounded-full bg-white/80 blur-[2px]" style={{ left, top }}
          animate={still ? {} : { x: [120, -240] }} transition={loop(time)} />
      ))}
      <motion.div key={mode} className={`absolute w-40 sm:w-60 ${flying ? 'top-4' : 'bottom-2'}`}
        initial={{ left: '-240px' }} animate={{ left: still ? '30%' : '100%' }}
        transition={still ? { duration: 0 } : loop(duration)}>
        <motion.svg viewBox="0 0 240 90" className="w-full drop-shadow-lg"
          animate={still ? {} : { y: flying ? [0, -7, 0] : [0, -1.5, 0] }}
          transition={loop(flying ? 2 : 0.35, 'easeInOut')}>
          <Vehicle />
        </motion.svg>
      </motion.div>
      {!flying && (
        <motion.div className={`absolute inset-x-0 bottom-0 ${ground[mode] || ground.bus}`}
          animate={still ? {} : { backgroundPositionX: ['0px', '-48px'] }} transition={loop(0.9)} />
      )}
    </div>
  )
}

export default function Profile({ background, onBookAgain }) {
  const { OpenTab, setOpenTab, profile, tickets, apiError } = useContext(BookingAPIState)
  const [page, setPage] = useState('upcoming')
  const user = { data: profile, error: apiError }
  const trips = { data: tickets, error: apiError }

  const today = new Date().toLocaleDateString('en-CA')
  const all = [...(trips.data || [])].sort((a, b) => b.date.localeCompare(a.date))
  const mine = all.filter(x => x.mode === OpenTab)
  const lists = {
    upcoming: mine.filter(x => x.status === 'confirmed' && x.date >= today).reverse(),
    past: mine.filter(x => x.status === 'confirmed' && x.date < today),
  }
  Object.keys(groups.Tickets).forEach(s => { lists[s] = mine.filter(x => x.status === s) })

  const done = all.filter(x => x.status === 'confirmed' && x.date < today).length
  const spent = mine.filter(x => x.status === 'confirmed').reduce((sum, x) => sum + x.amount, 0)
  const progress = Math.min(done / GOAL, 1) * 100
  const name = user.data?.name || 'Traveller'
  const stats = [['Trips completed', lists.past.length], ['Upcoming', lists.upcoming.length], ['Awaiting payment', lists.pending.length], ['Total spent', `₹${spent.toLocaleString('en-IN')}`]]

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-gradient-to-b from-sky-200 to-slate-300 bg-cover bg-center bg-fixed px-3 py-6 text-slate-900 sm:px-6"
        style={background ? { backgroundImage: `url(${background})` } : undefined}>
        <div className="mx-auto max-w-6xl space-y-6">
          <Tilt max={3} className="rounded-[2rem] bg-gradient-to-br from-blue-950/95 via-blue-900/95 to-sky-700/90 p-5 text-white shadow-2xl shadow-blue-950/40 sm:p-8">
            <header className="flex flex-wrap items-center gap-4">
              <motion.div initial={{ rotateY: -180 }} animate={{ rotateY: 0 }} transition={{ duration: 0.9 }}
                className="grid size-20 place-items-center rounded-3xl bg-white text-3xl font-black text-blue-950">
                {name.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </motion.div>
              <div className="min-w-0 flex-1 break-words">
                <h1 className="text-3xl font-black sm:text-5xl">{name}</h1>
                <p className="text-sm text-sky-100">{user.data?.email} <span className="ml-3">{user.data?.phone}</span></p>
                {user.data?.memberSince && <p className="text-sm text-sky-100">Member since {user.data.memberSince}</p>}
              </div>
              <div className="flex flex-wrap gap-1 rounded-2xl bg-white/15 p-1">
                {modes.map(([key, label]) => (
                  <button key={key} aria-pressed={OpenTab === key} onClick={() => setOpenTab(key)}
                    className={`rounded-xl px-3 py-2 font-bold ${OpenTab === key ? 'bg-white text-blue-950' : ''}`}>{label}</button>
                ))}
              </div>
            </header>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/20 bg-white/10 p-4">
                  <b className="text-2xl sm:text-3xl">{value}</b><p className="text-sm text-sky-100">{label}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm">{done < GOAL ? `Voyager: ${GOAL - done} more trips to Nomad` : 'You’ve reached Nomad'}</p>
            <div className="mt-2 h-1 rounded bg-white/25">
              <motion.div className="h-full rounded bg-amber-300" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1.6 }} />
            </div>
            <Scene mode={OpenTab} />
          </Tilt>

          <div className="grid items-start gap-5 lg:grid-cols-[15rem_1fr]">
            <nav className="flex gap-4 overflow-x-auto rounded-3xl bg-white/90 p-3 shadow-xl backdrop-blur-xl lg:sticky lg:top-4 lg:flex-col">
              {Object.entries(groups).map(([group, items]) => (
                <div key={group} className="flex shrink-0 items-center gap-1 lg:flex-col lg:items-stretch">
                  <p className="hidden px-3 text-sm font-bold text-slate-500 lg:block">{group}</p>
                  {Object.entries(items).map(([key, label]) => (
                    <button key={key} aria-current={page === key ? 'page' : undefined} onClick={() => setPage(key)}
                      className={`relative isolate flex shrink-0 justify-between gap-3 rounded-xl px-3 py-2.5 text-left font-bold ${page === key ? 'text-white' : 'hover:bg-blue-50'}`}>
                      {page === key && <motion.span layoutId="active" className="absolute inset-0 -z-10 rounded-xl bg-blue-800" />}
                      {label}{lists[key] && <span>{lists[key].length}</span>}
                    </button>
                  ))}
                </div>
              ))}
            </nav>

            <AnimatePresence mode="wait">
              <motion.section key={page} className="min-w-0 space-y-5" initial={{ opacity: 0, rotateX: -12, y: 20 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                <h2 className="inline-block rounded-2xl bg-white/90 px-5 py-2 text-2xl font-black shadow-lg">{titles[page]}</h2>
                {page === 'passengers' ? <Passengers />
                  : page === 'details' ? (
                    <><Status {...user} />{user.data && <PersonalDetails />}</>
                  ) : (
                    <>
                      <Status {...trips} />
                      {trips.data && (groups.Journeys[page]
                        ? <Journeys tickets={lists[page]} past={page === 'past'} onBookAgain={onBookAgain} />
                        : <Tickets tickets={lists[page]} />)}
                    </>
                  )}
              </motion.section>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </MotionConfig>
  )
}