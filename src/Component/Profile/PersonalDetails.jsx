import { useContext, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { card, input, button } from './ui'

const fields = [['name', 'Full name'], ['email', 'Email', 'email'], ['phone', 'Mobile number', 'tel'], ['dob', 'Date of birth', 'date'], ['gender', 'Gender'], ['city', 'City']]

export default function PersonalDetails() {
  const { profile, updateProfile } = useContext(BookingAPIState)
  const [draft, setDraft] = useState(null)
  const [saved, setSaved] = useState(false)
  const form = draft || profile
  const save = async e => {
    e.preventDefault()
    if (await updateProfile(form)) { setDraft(null); setSaved(true) }
  }
  return (
    <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2`}>
      {fields.map(([key, label, type = 'text']) => (
        <label key={key} className="text-sm font-bold">
          {label}
          <input className={`${input} font-normal`} type={type} required={key === 'name'} value={form[key] || ''}
            onChange={e => { setSaved(false); setDraft({ ...form, [key]: e.target.value }) }} />
        </label>
      ))}
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className={button} disabled={!draft}>Save changes</button>
        {saved && <span role="status" className="text-emerald-700">Changes saved</span>}
      </div>
    </form>
  )
}
