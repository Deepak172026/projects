import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import CouponForm from '../components/CouponForm'
import { useToast } from '../context/ToastContext'
import { Spinner } from '../components/Loading'
import { calculateEstimatedDelivery, formatShopDate } from '../utils/orderDates'
import SkeletonImage from '../components/SkeletonImage'

const paymentOptions = [
  { value: 'Cash on delivery', icon: '\u{1F4B5}', hint: 'Pay in cash when your order arrives' },
  { value: 'Pay on pickup', icon: '\u{1F3EC}', hint: 'Pay when you collect your order' },
]

const steps = ['Cart', 'Details', 'Order placed']

const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

const Heading = ({ children, number }) => (
  <h2 className="flex items-center gap-3 text-xl font-extrabold text-gray-900">
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-500 text-sm font-bold text-white shadow">
      {number}
    </span>
    {children}
  </h2>
)

const Checkout = () => {
  const { cartItems, subtotal, discount, total, couponCode, applyCoupon, removeCoupon, placeOrder } = useCart()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const estimatedDelivery = calculateEstimatedDelivery(new Date())
  const handleApplyCoupon = () => {
    const result = applyCoupon(couponInput, user?.email)
    if (result.success) {
      setCouponError('')
      showToast(`${result.code} applied. You saved 40%!`)
    } else {
      setCouponError(result.message)
      showToast(result.message, 'error')
    }
  }
  const [form, setForm] = useState(() => {
    const [firstName = '', ...lastNames] = (user?.name || '').trim().split(/\s+/)
    return { firstName, lastName: lastNames.join(' '), email: user?.email || '', phone: '', address: '', city: '', postalCode: '', payment: 'Cash on delivery' }
  })

  const updateField = (event) => {
    setError('')
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }
  const submitOrder = async (event) => {
    event.preventDefault()
    const requiredFields = [
      ['firstName', 'Enter your first name.'],
      ['lastName', 'Enter your last name.'],
      ['email', 'Enter a valid email address.'],
      ['phone', 'Enter your phone number.'],
      ['address', 'Enter your delivery address.'],
      ['city', 'Enter your city.'],
      ['postalCode', 'Enter your postal code.'],
    ]
    const missingField = requiredFields.find(([name]) => !form[name].trim())
    if (missingField) {
      setError(missingField[1])
      showToast(missingField[1], 'error')
      document.querySelector(`[name="${missingField[0]}"]`)?.focus()
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Enter a valid email address.')
      showToast('Enter a valid email address.', 'error')
      return
    }

    setIsSubmitting(true)
    await new Promise((resolve) => window.setTimeout(resolve, 650))
    try {
      const order = placeOrder({
        name: `${form.firstName.trim()} ${form.lastName.trim()}`,
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
      }, form.payment, user.email)
      if (!order) {
        setError('Your cart is empty. Add an item before checking out.')
        showToast('Your cart is empty. Add an item before checking out.', 'error')
        return
      }
      if (order.error) {
        setError(order.error)
        showToast(order.error, 'error')
        return
      }
      showToast('Order placed')
      navigate(`/order-success/${order.id}`)
    } catch {
      setError('We could not save your order. Please try again.')
      showToast('We could not save your order. Please try again.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass =
    'mt-2 w-full rounded-xl border-2 border-orange-100 bg-white px-4 py-3 font-normal text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100'

  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-orange-50/60 px-6 py-16">
        <div className="max-w-md rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl">{'\u{1F6D2}'}</div>
          <h1 className="mt-5 text-3xl font-extrabold text-gray-900">Your cart is empty</h1>
          <p className="mt-3 text-gray-500">Add items to your cart before checking out.</p>
          <Link
            to="/products"
            className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-7 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600"
          >
            Browse products {'\u2192'}
          </Link>
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-orange-50/60 px-6 py-16">
        <section className="w-full max-w-xl rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-lg shadow-orange-100 sm:p-10">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl">{'\u{1F512}'}</div>
          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-orange-500">Account required</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900">Sign in to place your order</h1>
          <p className="mt-3 text-gray-500">Your cart is saved. Log in or create an account to continue checkout.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              state={{ from: '/checkout' }}
              className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-7 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600"
            >
              Log in
            </Link>
            <Link
              to="/register"
              state={{ from: '/checkout' }}
              className="rounded-xl border-2 border-orange-500 px-7 py-3 font-bold text-orange-600 transition hover:bg-orange-50"
            >
              Create account
            </Link>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-orange-50/60">
      {/* Heading banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 px-6 py-12 text-white">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative mx-auto max-w-6xl">
          <p className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-bold uppercase tracking-widest">
            ShopEase checkout
          </p>
          <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
            Complete your <span className="text-yellow-300">order</span>
          </h1>
          <p className="mt-2 text-white/90">Enter your delivery details to place your order.</p>

          <ol className="mt-6 flex flex-wrap items-center gap-2 text-sm font-bold">
            {steps.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 ${
                    index === 1 ? 'bg-yellow-400 text-gray-900' : 'bg-white/20 text-white'
                  }`}
                >
                  <span>{index === 0 ? '\u2713' : index + 1}</span>
                  {step}
                </span>
                {index < steps.length - 1 && <span className="text-white/60">{'\u2192'}</span>}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <form
            noValidate
            onSubmit={submitOrder}
            className="space-y-9 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8"
          >
            <section>
              <Heading number="1">Contact information</Heading>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold text-gray-700">
                  First name
                  <input required name="firstName" value={form.firstName} onChange={updateField} autoComplete="given-name" className={fieldClass} />
                </label>
                <label className="text-sm font-bold text-gray-700">
                  Last name
                  <input required name="lastName" value={form.lastName} onChange={updateField} autoComplete="family-name" className={fieldClass} />
                </label>
                <label className="text-sm font-bold text-gray-700">
                  Account email
                  <input required name="email" type="email" value={form.email} readOnly autoComplete="email" className={`${fieldClass} cursor-not-allowed bg-orange-50/70 text-gray-500`} />
                </label>
                <label className="text-sm font-bold text-gray-700">
                  Phone number
                  <input required name="phone" type="tel" placeholder="10-digit mobile number" value={form.phone} onChange={updateField} autoComplete="tel" className={fieldClass} />
                </label>
              </div>
            </section>

            <section>
              <Heading number="2">Shipping address</Heading>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold text-gray-700 sm:col-span-2">
                  Street address
                  <input required name="address" placeholder="House no., street, area" value={form.address} onChange={updateField} autoComplete="street-address" className={fieldClass} />
                </label>
                <label className="text-sm font-bold text-gray-700">
                  City
                  <input required name="city" value={form.city} onChange={updateField} autoComplete="address-level2" className={fieldClass} />
                </label>
                <label className="text-sm font-bold text-gray-700">
                  Postal code
                  <input required name="postalCode" value={form.postalCode} onChange={updateField} autoComplete="postal-code" className={fieldClass} />
                </label>
              </div>
            </section>

            <section>
              <Heading number="3">Payment method</Heading>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {paymentOptions.map((option) => {
                  const selected = form.payment === option.value
                  return (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                        selected
                          ? 'border-orange-500 bg-orange-50 shadow-md shadow-orange-100'
                          : 'border-orange-100 hover:border-orange-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={option.value}
                        checked={selected}
                        onChange={updateField}
                        className="mt-1.5 accent-orange-500"
                      />
                      <span>
                        <span className="block font-bold text-gray-900">
                          {option.icon} {option.value}
                        </span>
                        <span className="mt-0.5 block text-sm text-gray-500">{option.hint}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </section>

            {error && (
              <p role="alert" className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                <span>Warning:</span>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-4 text-lg font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600 active:scale-[.98]"
            >
              {isSubmitting ? <Spinner label="Placing your order…" /> : <>Place order · {formatINR(total)}</>}
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-orange-100 bg-white p-6 shadow-lg shadow-orange-100 lg:sticky lg:top-24">
            <h2 className="text-xl font-extrabold text-gray-900">Order summary</h2>

            <div className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  {item.image && (
                    <span className="relative shrink-0">
                      <SkeletonImage src={item.image} alt="" containerClassName="h-14 w-14 rounded-xl border border-orange-100" className="h-full w-full object-cover" />
                      <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                        {item.quantity}
                      </span>
                    </span>
                  )}
                  <span className="flex-1 font-medium text-gray-700">
                    {item.name} {'\u00D7'} {item.quantity}
                  </span>
                  <span className="font-bold text-gray-900">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between border-t border-orange-100 pt-4 text-gray-600">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-900">{formatINR(subtotal)}</span>
            </div>
            <CouponForm compact value={couponInput} onChange={(value) => { setCouponInput(value); setCouponError('') }} onApply={handleApplyCoupon} onRemove={removeCoupon} applied={Boolean(couponCode)} code={couponCode} error={couponError} />
            {discount > 0 && <div className="mt-4 flex justify-between text-green-700"><span>Discount ({couponCode})</span><span className="font-semibold">-{formatINR(discount)}</span></div>}
            <div className="mt-4 flex justify-between border-t border-orange-100 pt-4 text-gray-600">
              <span>Shipping</span>
              <span className="rounded-full bg-green-100 px-3 py-0.5 text-sm font-bold text-green-700">Free</span>
            </div>

            <div className="mt-4 rounded-xl border border-orange-100 bg-orange-50/70 px-4 py-3" role="status">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Estimated delivery</p>
              <p className="mt-1 font-extrabold text-gray-900">{formatShopDate(estimatedDelivery)}</p>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-4">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-extrabold text-orange-600">{formatINR(total)}</span>
            </div>

            <Link to="/cart" className="mt-5 inline-block font-bold text-orange-600 transition hover:text-red-600">
              {'\u2190'} Back to cart
            </Link>
            <p className="mt-4 flex items-center gap-2 text-sm text-gray-500">
              <span>{'\u{1F512}'}</span> Secure checkout | 7-day easy returns
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default Checkout
