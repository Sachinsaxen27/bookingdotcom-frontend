import { useContext, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { AnimatePresence, motion } from 'motion/react'
import { Status, Tilt, card, input, button } from './ui'

const empty = { name: '', age: '', gender: 'Male' }

export default function Passengers() {
  const { passengers: data, apiError: error, addPassenger, removePassenger } = useContext(BookingAPIState)
  const [form, setForm] = useState(empty)
  const set = key => e => setForm({ ...form, [key]: e.target.value })
  const add = async e => {
    e.preventDefault()
    if (await addPassenger(form)) setForm(empty)
  }

  return (
    <>
      <form onSubmit={add} className={`${card} grid gap-3 sm:grid-cols-2`}>
        <input aria-label="Name" placeholder="Name" required className={input} value={form.name} onChange={set('name')} />
        <input aria-label="Age" placeholder="Age" type="number" min="0" max="120" required className={input} value={form.age} onChange={set('age')} />
        <select aria-label="Gender" className={input} value={form.gender} onChange={set('gender')}>
          <option>Male</option><option>Female</option><option>Other</option>
        </select>
        <button className={button}>Add passenger</button>
      </form>
      <Status data={data} error={error} />
      {data?.length === 0 && <p className={card}>Add a passenger to book faster next time.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <AnimatePresence>
          {data?.map(p => (
            <motion.div key={p.id} initial={{ opacity: 0, rotateY: 90 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, scale: 0.7 }}>
              <Tilt max={10} className={`${card} flex items-center gap-3`}>
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-800 text-xl font-black text-white">{p.name[0]}</span>
                <p className="min-w-0 flex-1 break-words"><b>{p.name}</b><br />{p.age} years, {p.gender}</p>
                <button onClick={() => removePassenger(p.id)} className="text-red-700 underline">Remove</button>
              </Tilt>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
