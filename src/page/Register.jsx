import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const highlights = [
  { icon: '🎁', text: 'Flat 40% OFF on your first order' },
  { icon: '📦', text: 'Track every order in one place' },
  { icon: '❤️', text: 'Save favorites to your wishlist' },
]

const Register = () => {
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please fill in your name, email, and password.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }

    setSaving(true)
    try {
      const result = await register(form)
      if (!result.success) setError(result.message)
      else navigate(location.state?.from || '/products')
    } catch (registrationError) {
      setError(registrationError.message || 'Could not create your account. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border-2 border-orange-100 bg-white px-4 py-3 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100'

  const length = form.password.length
  const strength = length === 0 ? 0 : length < 8 ? 1 : length < 12 ? 2 : 3
  const strengthLabel = ['', 'Too short', 'Good', 'Strong'][strength]
  const strengthColor = ['', 'bg-red-500', 'bg-yellow-400', 'bg-green-500'][strength]

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-orange-50/60 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-orange-200 md:grid-cols-2">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 p-10 text-white md:flex md:flex-col md:justify-between">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/10" />

          <div className="relative">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-lg">🛍️</span>
            <h2 className="mt-8 text-4xl font-extrabold leading-tight">
              Join Shop<span className="text-yellow-300">Ease</span> today
            </h2>
            <p className="mt-3 text-lg text-white/90">Create a free account and start saving big on everything you love.</p>
          </div>

          <ul className="relative mt-10 space-y-3">
            {highlights.map((item) => (
              <li key={item.text} className="flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 font-semibold backdrop-blur">
                <span className="text-xl">{item.icon}</span>
                {item.text}
              </li>
            ))}
          </ul>
        </aside>

        {/* Form */}
        <section className="p-7 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-widest text-orange-500">Join ShopEase</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900 md:text-4xl">Create your account</h1>
          <div className="mt-3 h-1.5 w-16 rounded-full bg-yellow-400" />
          <p className="mt-4 text-gray-500">Register with your name, email, and password.</p>

          <form noValidate onSubmit={submit} className="mt-7 space-y-5">
            <label className="block text-sm font-bold text-gray-700">
              Name
              <input
                autoComplete="name"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={updateField}
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-bold text-gray-700">
              Email
              <input
                autoComplete="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={updateField}
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-bold text-gray-700">
              Password
              <div className="relative">
                <input
                  autoComplete="new-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={updateField}
                  className={`${inputClass} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded-lg px-2 py-1 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex flex-1 gap-1" aria-hidden="true">
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 flex-1 rounded-full transition ${strength >= step ? strengthColor : 'bg-gray-200'}`}
                    />
                  ))}
                </div>
                <span className="w-16 text-right text-xs font-normal text-gray-500">
                  {strengthLabel || 'Min. 8 chars'}
                </span>
              </div>
            </label>

            {error && (
              <p role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                <span>⚠️</span>
                {error}
              </p>
            )}

            <button
              disabled={saving}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 text-lg font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600 active:scale-[.98] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? 'Creating account…' : 'Register →'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="font-bold text-orange-600 transition hover:text-red-600 hover:underline"
            >
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}

export default Register