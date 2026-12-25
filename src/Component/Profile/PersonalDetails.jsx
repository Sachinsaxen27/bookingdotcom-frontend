import { useContext, useState } from 'react'
import BookingAPIState from '../../Context/BookingAPIState'
import { card, input, button } from './ui'

const fields = [
  { key: 'name', label: 'Full name' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'phone', label: 'Mobile number', type: 'tel' },
  { key: 'dob', label: 'Date of birth', type: 'date' },
  { key: 'gender', label: 'Gender', options: ['Male', 'Female', 'Other'] },
  { key: 'city', label: 'City' },
]

export default function PersonalDetails() {
  const { profile, updateProfile } = useContext(BookingAPIState)
  const [draft, setDraft] = useState(null)
  const [saved, setSaved] = useState(false)
  const form = draft || profile

  const change = (key, value) => {
    setSaved(false)
    setDraft({ ...form, [key]: value })
  }

  const save = async e => {
    e.preventDefault()
    // console.log('Hit')
    if (await updateProfile(form)) {
      setDraft(null)
      setSaved(true)
    }
  }

  return (
    <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2`}>
      {fields.map(({ key, label, type = 'text', options }) => (
        <label key={key} className="text-sm font-bold">
          {label}
          {options ? (
            <select
              className={`${input} w-full font-normal`}
              value={form[key] || ''}
              onChange={e => change(key, e.target.value)}
            >
              <option value="" disabled>Select gender</option>
              {options.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          ) : (
            <input
              className={`${input} w-full font-normal`}
              type={type}
              required={key === 'name'}
              value={form[key] || ''}
              onChange={e => change(key, e.target.value)}
            />
          )}
        </label>
      ))}

      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" className={button} disabled={!draft}>Save changes</button>
        {saved && <span role="status" className="text-emerald-700">Changes saved</span>}
      </div>
    </form>
  )
}