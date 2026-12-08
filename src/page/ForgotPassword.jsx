import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/Loading'

const ForgotPassword = () => {
  const { resetPassword } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [stage, setStage] = useState('email')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submitEmail = (event) => {
    event.preventDefault()
    setError('')
    setStage('link-sent')
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }
    if (password !== confirmation) {
      setError('The passwords do not match.')
      return
    }

    setSaving(true)
    try {
      const result = await resetPassword(email, password)
      if (result.success) setStage('complete')
      else setError(result.message)
    } catch {
      setError('Could not reset your password. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass = 'mt-2 w-full rounded-xl border-2 border-orange-100 bg-white px-4 py-3 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100'

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-orange-50/60 px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-orange-100 bg-white p-7 shadow-xl shadow-orange-100 sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl" aria-hidden="true">
          {stage === 'complete' ? '✓' : '🔐'}
        </div>
        <p className="mt-6 text-center text-sm font-bold uppercase tracking-widest text-orange-500">Account recovery</p>
        <h1 className="mt-1 text-center text-3xl font-extrabold text-gray-900">
          {stage === 'email' && 'Forgot your password?'}
          {stage === 'link-sent' && 'Check your inbox'}
          {stage === 'reset' && 'Choose a new password'}
          {stage === 'complete' && 'Password updated'}
        </h1>

        {stage === 'email' && (
          <>
            <p className="mt-3 text-center text-gray-500">Enter the email address on your account to start a password reset.</p>
            <form onSubmit={submitEmail} className="mt-7 space-y-5">
              <label className="block text-sm font-bold text-gray-700">
                Email
                <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className={inputClass} />
              </label>
              <button className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 font-bold text-white shadow-md transition hover:from-orange-600 hover:to-red-600">
                Send reset link
              </button>
            </form>
          </>
        )}

        {stage === 'link-sent' && (
          <div className="mt-5 text-center">
            <p className="text-gray-600">If an account exists for <strong>{email}</strong>, it would receive reset instructions.</p>
            <p className="mt-3 rounded-xl bg-orange-50 p-3 text-sm text-orange-800">Demo flow: no email is sent. Continue with the simulated reset link below.</p>
            <button type="button" onClick={() => setStage('reset')} className="mt-6 w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 font-bold text-white shadow-md transition hover:from-orange-600 hover:to-red-600">
              Open mock reset link
            </button>
          </div>
        )}

        {stage === 'reset' && (
          <form onSubmit={submitPassword} className="mt-6 space-y-5">
            <p className="text-center text-sm text-gray-500">Set a new password for {email}.</p>
            <label className="block text-sm font-bold text-gray-700">
              New password
              <input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
            </label>
            <label className="block text-sm font-bold text-gray-700">
              Confirm new password
              <input required minLength={8} type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className={inputClass} />
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
            <button disabled={saving} className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 font-bold text-white shadow-md transition hover:from-orange-600 hover:to-red-600 disabled:cursor-wait disabled:opacity-60">
              {saving ? <Spinner label="Updating password…" /> : 'Update password'}
            </button>
          </form>
        )}

        {stage === 'complete' && (
          <div className="mt-5 text-center">
            <p className="text-gray-600">Your password has been changed. You can now log in with the new password.</p>
            <Link to="/login" state={location.state} className="mt-6 inline-flex w-full justify-center rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 font-bold text-white shadow-md transition hover:from-orange-600 hover:to-red-600">
              Back to log in
            </Link>
          </div>
        )}

        {stage !== 'complete' && <p className="mt-7 text-center text-sm text-gray-600">Remembered it? <Link to="/login" state={location.state} className="font-bold text-orange-600 hover:text-red-600 hover:underline">Back to log in</Link></p>}
      </section>
    </main>
  )
}

export default ForgotPassword
