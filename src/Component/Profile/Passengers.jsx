import { useContext, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { AnimatePresence, motion } from 'motion/react'
import { Status, Tilt, card, input, button } from './ui'

const empty = {
  name: '', passengerAge: '', passengerGender: 'Male', mobileno: '', email: '',
  isWhatsapp: true, whatsappno: '', passenger_house_number: '', passenger_area: '',
  passenger_city: '', passenger_state: '', passenger_postal_code: ''
}

const fields = [
  { key: 'name', label: 'Full name', required: true },
  { key: 'passengerAge', label: 'Age', type: 'number', min: 0, max: 120, required: true },
  { key: 'passengerGender', label: 'Gender', options: ['Male', 'Female', 'Other'] },
  { key: 'mobileno', label: 'Mobile number', type: 'tel', pattern: '[0-9]{10}' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'passenger_house_number', label: 'House number' },
  { key: 'passenger_area', label: 'Area' },
  { key: 'passenger_city', label: 'City' },
  { key: 'passenger_state', label: 'State' },
  { key: 'passenger_postal_code', label: 'PIN code', inputMode: 'numeric', pattern: '[0-9]{6}' }
]

export default function Passengers() {
  const { passengers: data, apiError: error, addPassenger, removePassenger } = useContext(BookingAPIState)
  const [form, setForm] = useState(empty)
  const set = (key, value) => setForm(old => ({ ...old, [key]: value }))

  const add = async e => {
    e.preventDefault()
    const body = { ...form, whatsappno: form.isWhatsapp ? form.mobileno : form.whatsappno }
    if (await addPassenger(body)) setForm(empty)
  }

  return (
    <>
      <form onSubmit={add} className={`${card} grid gap-3 sm:grid-cols-2`}>
        {fields.map(({ key, label, options, ...props }) => (
          <label key={key} className="min-w-0 text-sm font-bold">
            {label}
            {options ? (
              <select className={`${input} w-full font-normal`} value={form[key]} onChange={e => set(key, e.target.value)}>
                {options.map(o => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input {...props} className={`${input} w-full font-normal`} value={form[key]} onChange={e => set(key, e.target.value)} />
            )}
          </label>
        ))}

        <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2">
          <input type="checkbox" checked={form.isWhatsapp} onChange={e => set('isWhatsapp', e.target.checked)} />
          Mobile number is on WhatsApp
        </label>

        {!form.isWhatsapp && (
          <label className="min-w-0 text-sm font-bold">
            WhatsApp number
            <input type="tel" pattern="[0-9]{10}" className={`${input} w-full font-normal`} value={form.whatsappno} onChange={e => set('whatsappno', e.target.value)} />
          </label>
        )}

        <button className={`${button} sm:col-span-2`}>Add passenger</button>
      </form>

      <Status data={data} error={error} />
      {data?.length === 0 && <p className={card}>Add a passenger to book faster next time.</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <AnimatePresence>
          {data?.map(p => (
            <motion.div key={p._id} initial={{ opacity: 0, rotateY: 90 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, scale: 0.7 }}>
              <Tilt max={10} className={`${card} flex items-center gap-3`}>
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-800 text-xl font-black text-white">{p.name?.[0]}</span>
                <p className="min-w-0 flex-1 break-words">
                  <b>{p.name}</b><br />
                  {p.passengerAge} years, {p.passengerGender}<br />
                  <span className="text-sm">{[p.mobileno, p.passenger_city].filter(Boolean).join(' · ')}</span>
                </p>
                <button onClick={() => removePassenger(p._id)} className="text-red-700 underline">Remove</button>
              </Tilt>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}