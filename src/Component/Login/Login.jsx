import React, { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { apiUrl } from '../../config';
import BookingAPIState from '../../Context/BookingAPIState';
import buslogin from '../../images/buslogin.png'
import mountain from '/mountain1.jpg'

const inputClass = 'w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-[#14213D] placeholder-slate-400 outline-none transition focus:border-[#14213D] focus:bg-white focus:ring-4 focus:ring-[#FFB703]/40'

// Ticket halves with real cut-out notches, so the mountain shows through
const notched = (color, edge) => ({
    background: `radial-gradient(circle at 0 ${edge}, transparent 14px, ${color} 15px) left / 51% 100% no-repeat, radial-gradient(circle at 100% ${edge}, transparent 14px, ${color} 15px) right / 51% 100% no-repeat`,
})

function Login() {
    const { settoken } = useContext(BookingAPIState)
    const router = useNavigate()
    const [useSecretNumber, setUseSecretNumber] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [UserForm, setUserForm] = useState({ email: "", password: '' })

    // 0%, 50% or 100% of the route
    const progress = (UserForm.email ? 50 : 0) + (UserForm.password ? 50 : 0)

    const handleChange = (e) => {
        const { name, value } = e.target
        setUserForm((prev) => ({ ...prev, [name]: value }))
    }

    const switchMode = (secret) => {
        setUseSecretNumber(secret)
        setShowPassword(false)
        setUserForm((prev) => ({ ...prev, password: '' }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(UserForm.email);
        const payload = {
            ...(isEmail ? { email: UserForm.email } : { username: UserForm.email }),
            ...(useSecretNumber ? { secert_code: UserForm.password } : { password: UserForm.password }),
        };
        setLoading(true)
        try {
            const res = await fetch(`${apiUrl}user/user-login`, {
                method: "POST",
                headers: { 'Content-Type': "application/json" },
                body: JSON.stringify(payload)
            })
            const data = await res.json()
            if (!data.success) throw new Error(data?.error)
            toast.success(data?.msg)
            settoken(data?.auth_token)
            sessionStorage.setItem('auth-token', data?.auth_token)
            setUserForm({ email: '', password: '' })
            router('/')
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div
            className="flex min-h-screen items-center justify-center bg-cover bg-center px-4 pb-10 pt-24"
            style={{ backgroundImage: `url(${mountain})` }}
        >
            <div className="w-full max-w-md drop-shadow-2xl">
                <div className="rounded-t-3xl px-6 pb-7 pt-6 text-[#14213D]" style={notched('#FFB703', '100%')}>
                    <p className="font-bold">MyBooking.com</p>
                    <h1 className="mt-2 text-3xl font-black">Welcome back, traveller</h1>

                    <div className="relative mt-6 h-9">
                        <div className="absolute inset-x-0 bottom-1 border-t-4 border-dotted border-[#14213D]" />
                        <img
                            src={buslogin}
                            alt=""
                            className="absolute bottom-2 h-8 w-8 transition-all duration-700 motion-reduce:transition-none"
                            style={{ left: `calc(${progress}% - ${progress * 0.32}px)` }}
                        />
                    </div>
                    <div className="mt-1 flex justify-between text-xs font-semibold">
                        <span>Sign in</span>
                        <span>Your trips</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 rounded-b-3xl px-6 pb-6 pt-7" style={notched('#ffffff', '0')}>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Sign in method">
                        {[['Password', false], ['Secret number', true]].map(([text, secret]) => (
                            <button
                                key={text}
                                type="button"
                                aria-pressed={useSecretNumber === secret}
                                onClick={() => switchMode(secret)}
                                className={`rounded-lg py-2 text-sm font-semibold transition ${useSecretNumber === secret ? 'bg-[#14213D] text-white shadow' : 'text-slate-600 hover:bg-white'}`}
                            >
                                {text}
                            </button>
                        ))}
                    </div>

                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm font-semibold text-[#14213D]">Email or username</label>
                        <input id="email" name="email" required autoComplete="username" value={UserForm.email} onChange={handleChange} className={inputClass} />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1 block text-sm font-semibold text-[#14213D]">
                            {useSecretNumber ? 'Secret number' : 'Password'}
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                name="password"
                                required
                                type={showPassword ? 'text' : 'password'}
                                inputMode={useSecretNumber ? 'numeric' : 'text'}
                                autoComplete={useSecretNumber ? 'off' : 'current-password'}
                                value={UserForm.password}
                                onChange={handleChange}
                                className={`${inputClass} pr-16`}
                            />
                            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#14213D]">
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#14213D] py-4 text-lg font-bold text-white transition hover:bg-[#22366b] focus:outline-none focus:ring-4 focus:ring-[#FFB703] disabled:opacity-60">
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>

                    <p className="text-center text-sm text-slate-600">
                        New here? <Link to="/signup" className="font-bold text-[#14213D] underline">Create an account</Link>
                    </p>
                </form>
            </div>
        </div>
    )
}

export default Login    