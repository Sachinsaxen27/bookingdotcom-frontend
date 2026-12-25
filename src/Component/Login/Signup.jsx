// import React, { useState, useEffect } from 'react'
// import { Link, useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import PhoneInput from 'react-phone-input-2';
// import 'react-phone-input-2/lib/style.css';
// import { apiUrl } from '../../config';
// import adduser from '../../images/adduser.png'
// import mountain from '../../../public/mountain1.jpg'
// const PhoneInput = PhoneInputModule.default;
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import PhoneInputModule from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

import { apiUrl } from '../../config';
import adduser from '../../images/adduser.png';

const PhoneInput = PhoneInputModule.default;
const mountain = '/mountain1.jpg';
const emptyForm = {
  first_name: "", middle_name: "", last_name: "", username: "",
  email: "", mobile: "", password: "", secert_code: "", user_dob: "",
}

const inputClass = 'w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-[#14213D] placeholder-slate-400 outline-none transition focus:border-[#14213D] focus:bg-white focus:ring-4 focus:ring-[#FFB703]/40'

// Defined outside Signup so inputs don't lose focus on every keystroke
function Field({ label, name, required = true, hint, children, ...props }) {
  return (
    <div className="min-w-0">
      <label htmlFor={name} className="mb-1 block text-sm font-semibold text-[#14213D]">
        {label} {required
          ? <span className="text-red-600">*</span>
          : <span className="font-normal text-slate-500">(optional)</span>}
      </label>
      <div className="relative">
        <input id={name} name={name} required={required} className={inputClass} {...props} />
        {children}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

function Signup() {
  const router = useNavigate()
  const [UserForm, setUserForm] = useState(emptyForm)
  const [photo, setPhoto] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dialCode, setDialCode] = useState('91')
  const hasMobile = UserForm.mobile.length - 1 - dialCode.length >= 6
  // console.log('PhoneInput:', PhoneInput);
  // console.log('PhoneInput type:', typeof PhoneInput);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo) }, [photo])

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserForm((prev) => ({ ...prev, [name]: value }))
  }

  const fullName = [UserForm.first_name, UserForm.middle_name, UserForm.last_name]
    .map((part) => part.trim()).filter(Boolean).join(' ')

  const required = Object.keys(emptyForm).filter((key) => key !== 'middle_name')
  const filled = required.filter((key) => key === 'mobile' ? hasMobile : UserForm[key]).length
  const progress = Math.round((filled / required.length) * 100)

  const bind = (name) => ({ name, value: UserForm[name], onChange: handleChange })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (UserForm.username.length < 6) {
      toast.error("Username must be at least 6 characters")
      return
    }
    if (!hasMobile) {
      toast.error("Enter a valid mobile number")
      return
    }
    setLoading(true)
    try {
      const { username, email, mobile, password, secert_code, user_dob } = UserForm
      const res = await fetch(`${apiUrl}user/user-signup`, {
        method: "POST",
        headers: { 'Content-Type': "application/json" },
        body: JSON.stringify({ name: fullName, username, email, mobile, password, secert_code, user_dob }),
      })
      const data = await res.json()
      if (!data.success) throw new Error(data?.msg)
      toast.success(data?.msg)
      setUserForm(emptyForm)
      router('/login')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat px-3 pb-10 pt-24"
      style={{ backgroundImage: `url(${mountain})` }}
    >
      <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-3xl shadow-2xl lg:flex-row">

        {/* Live ticket stub */}
        <aside className="flex flex-col gap-6 bg-[#FFB703] p-6 text-[#14213D] md:p-8 lg:w-80">
          <div className="flex items-center gap-2">
            <img src={adduser} alt="" className="h-7 w-7" />
            <span className="text-lg font-bold">MyBooking.com</span>
          </div>

          <div>
            <h1 className="text-3xl font-black leading-tight">Your next trip starts here</h1>
            <p className="mt-2 text-sm">Fill in the form and watch your traveller pass come to life.</p>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-lg lg:-rotate-2">
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-2xl font-black">
                {photo
                  ? <img src={photo} alt="Your selected profile" className="h-full w-full object-cover" />
                  : (UserForm.first_name[0]?.toUpperCase() || '?')}
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold">{fullName || 'Your name'}</p>
                <p className="truncate text-sm text-slate-500">@{UserForm.username || 'username'}</p>
              </div>
            </div>
            <div className="my-4 border-t-2 border-dashed border-slate-300" />
            <div className="flex justify-between text-sm font-semibold">
              <span>Pass completion</span>
              <span>{progress}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-[#14213D] transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </aside>

        {/* Form */}
        <main className="flex-1 border-t-4 border-dashed border-[#14213D] bg-white p-5 md:p-8 lg:border-l-4 lg:border-t-0">
          <h2 className="text-2xl font-bold text-[#14213D]">Create your account</h2>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="First name" autoComplete="given-name" {...bind('first_name')} />
              <Field label="Middle name" required={false} autoComplete="additional-name" {...bind('middle_name')} />
              <Field label="Last name" autoComplete="family-name" {...bind('last_name')} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Username" minLength={6} autoComplete="username" hint="At least 6 characters" {...bind('username')} />
              <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
              <div className="min-w-0">
                <label htmlFor="mobile" className="mb-1 block text-sm font-semibold text-[#14213D]">
                  Mobile number <span className="text-red-600">*</span>
                </label>
                <PhoneInput
                  country="in"
                  enableSearch
                  countryCodeEditable={false}
                  value={UserForm.mobile}
                  onChange={(value, country) => {
                    setDialCode(country.dialCode);
                    setUserForm((prev) => ({
                      ...prev,
                      mobile: value ? `+${value}` : ''
                    }));
                  }}
                  inputProps={{
                    id: 'mobile',
                    name: 'mobile',
                    autoComplete: 'tel'
                  }}
                  inputStyle={{
                    width: '100%',
                    height: 52,
                    borderRadius: 12,
                    border: '2px solid #e2e8f0',
                    background: '#f8fafc'
                  }}
                />
              </div>
              <Field label="Date of birth" type="date" max={new Date().toISOString().split('T')[0]} {...bind('user_dob')} />
              <Field label="Password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...bind('password')}>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#14213D]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </Field>
              <Field label="Secret number" inputMode="numeric" {...bind('secert_code')} />
            </div>

            <label className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-4 text-center transition hover:border-[#14213D] hover:bg-amber-50 focus-within:ring-4 focus-within:ring-[#FFB703]/40">
              <span className="font-semibold text-[#14213D]">{photo ? 'Change photo' : 'Add your photo'}</span>
              <span className="block text-xs text-slate-500">It appears on your pass</span>
              <input
                type="file"
                name="userphoto"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files[0]
                  setPhoto(file ? URL.createObjectURL(file) : '')
                }}
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#14213D] py-4 text-lg font-bold text-white transition hover:bg-[#22366b] focus:outline-none focus:ring-4 focus:ring-[#FFB703] disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already have an account? <Link to="/login" className="font-bold text-[#14213D] underline">Log in</Link>
            </p>
          </form>
        </main>
      </div>
    </div>
  )
}

export default Signup