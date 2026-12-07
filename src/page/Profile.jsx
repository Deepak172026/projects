import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const emptyAddress = { label: '', recipient: '', phone: '', street: '', city: '', state: '', postalCode: '' }
const inputClass =
  'mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500'
const primaryBtn =
  'rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600 active:scale-[.98]'
const ghostBtn =
  'rounded-xl border border-gray-200 bg-white px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50'

const tabs = [
  { id: 'details', label: 'Personal details', icon: '👤' },
  { id: 'addresses', label: 'Saved addresses', icon: '📍' },
  { id: 'security', label: 'Password & security', icon: '🔒' },
]

const quickLinks = [
  { to: '/orders', label: 'My Orders', icon: '📦' },
  { to: '/wishlist', label: 'Wishlist', icon: '❤️' },
  { to: '/cart', label: 'My Cart', icon: '🛒' },
]

const Profile = () => {
  const { user, updateProfile, changePassword, logout } = useAuth()
  const navigate = useNavigate()
  const fileInput = useRef(null)
  const [tab, setTab] = useState('details')
  const [editing, setEditing] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gender: user?.gender || '',
    dateOfBirth: user?.dateOfBirth || '',
    avatar: user?.avatar || '',
    addresses: user?.addresses || [],
  })
  const [address, setAddress] = useState(emptyAddress)
  const [password, setPassword] = useState({ current: '', next: '' })
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  if (!user)
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-6 py-20">
        <div className="max-w-sm rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">🔐</div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Log in to view your profile</h1>
          <p className="mt-2 text-gray-500">Access your details, addresses and orders.</p>
          <Link to="/login" className={`${primaryBtn} mt-6 inline-block`}>
            Log in
          </Link>
        </div>
      </main>
    )

  const setField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const choosePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Choose an image smaller than 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((current) => ({ ...current, avatar: reader.result }))
    reader.readAsDataURL(file)
  }

  const removePhoto = () => {
    setForm((current) => ({ ...current, avatar: '' }))
    updateProfile({ avatar: '' })
    if (fileInput.current) fileInput.current.value = ''
    setError('')
    setNotice('Profile photo removed.')
  }

  const saveProfile = (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a name and valid email address.')
      return
    }
    if (form.email.toLowerCase() !== user.email.toLowerCase()) {
      setError('Changing the account email is not supported. Keep the email used to log in.')
      return
    }
    updateProfile({ ...form, name: form.name.trim() })
    setEditing(false)
    setNotice('Profile saved.')
  }

  const cancelEdit = () => {
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      gender: user.gender || '',
      dateOfBirth: user.dateOfBirth || '',
      avatar: user.avatar || '',
      addresses: user.addresses || [],
    })
    setEditing(false)
    setError('')
  }

  const persistAddresses = (addresses, message) => {
    setForm((current) => ({ ...current, addresses }))
    updateProfile({ addresses })
    setError('')
    setNotice(message)
  }

  const addAddress = (event) => {
    event.preventDefault()
    if (!address.street || !address.city || !address.postalCode) return
    const isFirst = form.addresses.length === 0
    persistAddresses([...form.addresses, { ...address, id: Date.now(), isDefault: isFirst }], 'Address added.')
    setAddress(emptyAddress)
    setShowAddForm(false)
  }

  const removeAddress = (id) => {
    let addresses = form.addresses.filter((item) => item.id !== id)
    if (addresses.length && !addresses.some((item) => item.isDefault)) {
      addresses = addresses.map((item, index) => ({ ...item, isDefault: index === 0 }))
    }
    persistAddresses(addresses, 'Address removed.')
  }

  const makeDefault = (id) =>
    persistAddresses(
      form.addresses.map((item) => ({ ...item, isDefault: item.id === id })),
      'Default address updated.'
    )

  const savePassword = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (password.next.length < 8) {
      setError('Use a new password with at least 8 characters.')
      return
    }
    const result = await changePassword(password.current, password.next)
    if (!result.success) {
      setError(result.message)
      return
    }
    setPassword({ current: '', next: '' })
    setNotice('Password changed.')
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const switchTab = (id) => {
    setTab(id)
    setNotice('')
    setError('')
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      {/* Cover + identity */}
      <div className="h-44 bg-gradient-to-r from-orange-500 via-orange-500 to-red-500 sm:h-52" />
      <div className="mx-auto -mt-20 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center gap-5 rounded-3xl bg-white p-6 shadow-lg sm:flex-row sm:p-8">
          <div className="relative">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              aria-label="Upload profile photo"
              className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-4xl font-bold text-orange-600 ring-4 ring-white shadow-md"
            >
              {form.avatar ? <img src={form.avatar} alt="Profile" className="h-full w-full object-cover" /> : initials}
            </button>
            {form.avatar && (
              <button
                type="button"
                onClick={removePhoto}
                className="mt-2 w-full text-sm font-semibold text-red-600 transition hover:text-red-700"
              >
                Remove photo
              </button>
            )}
            <span className="pointer-events-none absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-sm text-white ring-2 ring-white">
              📷
            </span>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={choosePhoto} />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">Your account</p>
            <h1 className="mt-1 text-2xl font-extrabold text-gray-900 sm:text-3xl">{user.name}</h1>
            <p className="text-gray-500">{user.email}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                ⭐ ShopEase Member
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                📍 {form.addresses.length} saved {form.addresses.length === 1 ? 'address' : 'addresses'}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="rounded-xl border border-red-200 px-5 py-2.5 font-semibold text-red-600 transition hover:bg-red-50"
          >
            Log out
          </button>
        </div>

        {(notice || error) && (
          <p
            role={error ? 'alert' : 'status'}
            className={`mt-5 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
              error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'
            }`}
          >
            <span>{error ? '⚠️' : '✅'}</span>
            {error || notice}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Sidebar */}
          <aside className="space-y-6">
            <nav className="rounded-2xl bg-white p-3 shadow-sm">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-medium transition ${
                    tab === item.id ? 'bg-orange-500 text-white shadow' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-widest text-gray-400">
                Quick links
              </p>
              {quickLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center justify-between rounded-xl px-4 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                  </span>
                  <span className="text-gray-400">→</span>
                </Link>
              ))}
            </div>
          </aside>

          {/* Content */}
          <div>
            {tab === 'details' && (
              <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Personal details</h2>
                    <p className="text-sm text-gray-500">Select your photo above to upload a new one (max 2 MB).</p>
                  </div>
                  {!editing && (
                    <button
                      onClick={() => {
                        setError('')
                        setNotice('')
                        setEditing(true)
                      }}
                      className={primaryBtn}
                    >
                      ✏️ Edit profile
                    </button>
                  )}
                </div>

                <form onSubmit={saveProfile} className="mt-6 grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-medium text-gray-700">
                    Full name
                    <input disabled={!editing} name="name" value={form.name} onChange={setField} className={inputClass} />
                  </label>
                  <label className="text-sm font-medium text-gray-700">
                    Email address
                    <input disabled={!editing} type="email" name="email" value={form.email} onChange={setField} className={inputClass} />
                  </label>
                  <label className="text-sm font-medium text-gray-700">
                    Phone number
                    <input disabled={!editing} type="tel" name="phone" value={form.phone} onChange={setField} className={inputClass} placeholder="Add phone number" />
                  </label>
                  <label className="text-sm font-medium text-gray-700">
                    Gender (optional)
                    <select disabled={!editing} name="gender" value={form.gender} onChange={setField} className={inputClass}>
                      <option value="">Prefer not to say</option>
                      <option>Woman</option>
                      <option>Man</option>
                      <option>Non-binary</option>
                      <option>Self-describe</option>
                    </select>
                  </label>
                  <label className="text-sm font-medium text-gray-700 sm:col-span-2 sm:max-w-sm">
                    Date of birth (optional)
                    <input disabled={!editing} type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={setField} className={inputClass} />
                  </label>
                  {editing && (
                    <div className="flex gap-3 pt-2 sm:col-span-2">
                      <button className={primaryBtn}>Save profile</button>
                      <button type="button" onClick={cancelEdit} className={ghostBtn}>
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </section>
            )}

            {tab === 'addresses' && (
              <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Saved addresses</h2>
                    <p className="text-sm text-gray-500">Choose where your orders are delivered.</p>
                  </div>
                  {!showAddForm && (
                    <button onClick={() => setShowAddForm(true)} className={primaryBtn}>
                      + Add new address
                    </button>
                  )}
                </div>

                {form.addresses.length === 0 && !showAddForm ? (
                  <div className="py-12 text-center">
                    <div className="text-5xl">📭</div>
                    <p className="mt-3 font-semibold text-gray-800">No addresses saved yet</p>
                    <p className="text-sm text-gray-500">Add one to speed up checkout.</p>
                  </div>
                ) : (
                  <ul className="mt-6 grid gap-4 md:grid-cols-2">
                    {form.addresses.map((item) => (
                      <li
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border-2 p-5 transition ${
                          item.isDefault ? 'border-orange-500 bg-orange-50/40' : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-gray-900 px-3 py-1 text-xs font-bold text-white">
                              {item.label || 'Address'}
                            </span>
                            {item.isDefault && (
                              <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                                Default
                              </span>
                            )}
                          </div>
                          {item.recipient && <p className="mt-3 font-semibold text-gray-900">{item.recipient}</p>}
                          <p className="mt-1 text-sm leading-relaxed text-gray-600">
                            {item.street}, {item.city}
                            {item.state && `, ${item.state}`} {item.postalCode}
                          </p>
                          {item.phone && <p className="mt-1 text-sm text-gray-600">📞 {item.phone}</p>}
                        </div>
                        <div className="mt-4 flex items-center gap-4 border-t border-gray-100 pt-3 text-sm font-semibold">
                          {!item.isDefault && (
                            <button onClick={() => makeDefault(item.id)} className="text-orange-600 hover:underline">
                              Set as default
                            </button>
                          )}
                          <button onClick={() => removeAddress(item.id)} className="ml-auto text-red-600 hover:underline">
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {showAddForm && (
                  <form onSubmit={addAddress} className="mt-6 grid gap-4 rounded-2xl bg-gray-50 p-5 sm:grid-cols-2">
                    <h3 className="font-bold text-gray-900 sm:col-span-2">New address</h3>
                    {[
                      ['label', 'Label (Home, Work)'],
                      ['recipient', 'Recipient name'],
                      ['phone', 'Phone'],
                      ['street', 'Street address'],
                      ['city', 'City'],
                      ['state', 'State'],
                      ['postalCode', 'Postal code'],
                    ].map(([name, label]) => (
                      <label key={name} className="text-sm font-medium text-gray-700">
                        {label}
                        <input
                          required={['street', 'city', 'postalCode'].includes(name)}
                          name={name}
                          value={address[name]}
                          onChange={(event) => setAddress((current) => ({ ...current, [name]: event.target.value }))}
                          className={inputClass}
                        />
                      </label>
                    ))}
                    <div className="flex gap-3 pt-2 sm:col-span-2">
                      <button className={primaryBtn}>Save address</button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(false)
                          setAddress(emptyAddress)
                        }}
                        className={ghostBtn}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </section>
            )}

            {tab === 'security' && (
              <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="border-b border-gray-100 pb-5">
                  <h2 className="text-xl font-bold text-gray-900">Password & security</h2>
                  <p className="text-sm text-gray-500">Use at least 8 characters for your new password.</p>
                </div>
                <form onSubmit={savePassword} className="mt-6 grid max-w-xl gap-5">
                  <label className="text-sm font-medium text-gray-700">
                    Current password
                    <input
                      required
                      type="password"
                      autoComplete="current-password"
                      value={password.current}
                      onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))}
                      className={inputClass}
                    />
                  </label>
                  <label className="text-sm font-medium text-gray-700">
                    New password
                    <input
                      required
                      minLength={8}
                      type="password"
                      autoComplete="new-password"
                      value={password.next}
                      onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))}
                      className={inputClass}
                    />
                  </label>
                  <button className={`${primaryBtn} justify-self-start`}>Update password</button>
                </form>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}

export default Profile
