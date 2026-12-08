import { useState } from 'react'
import { Link } from 'react-router-dom'
import CartItem from '../components/CartItem'
import CouponForm from '../components/CouponForm'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'

const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(amount)

const Cart = () => {
  const { cartItems, subtotal, discount, total, couponCode, applyCoupon, removeCoupon, clearCart } = useCart()
  const { showToast } = useToast()
  const { user } = useAuth()
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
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

  return (
    <main className="min-h-screen bg-orange-50/60">
      {/* Heading banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 px-6 py-12 text-white">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-bold uppercase tracking-widest">
              Your selection
            </p>
            <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
              Shopping <span className="text-yellow-300">cart</span> {'\u{1F6D2}'}
            </h1>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="rounded-xl border-2 border-white/70 px-5 py-2 text-sm font-bold transition hover:bg-white hover:text-red-600"
            >
              Clear cart
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {cartItems.length === 0 ? (
          <section className="mx-auto max-w-md rounded-3xl border border-orange-100 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl">
              {'\u{1F6D2}'}
            </div>
            <h2 className="mt-5 text-2xl font-extrabold text-gray-900">Your cart is empty</h2>
            <p className="mt-2 text-gray-500">Find something you love and add it to your cart.</p>
            <Link
              to="/products"
              className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-7 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600"
            >
              Browse products {'\u2192'}
            </Link>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="rounded-3xl border border-orange-100 bg-white px-5 shadow-sm sm:px-8">
              {cartItems.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
              <Link
                to="/products"
                className="my-5 inline-block font-bold text-orange-600 transition hover:text-red-600"
              >
                {'\u2190'} Continue shopping
              </Link>
            </section>

            <aside className="h-fit rounded-3xl border border-orange-100 bg-white p-6 shadow-lg shadow-orange-100 lg:sticky lg:top-24">
              <h2 className="text-xl font-extrabold text-gray-900">Order summary</h2>

              <div className="mt-5 flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">{formatINR(subtotal)}</span>
              </div>
              <div className="mt-3 flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="rounded-full bg-green-100 px-3 py-0.5 text-sm font-bold text-green-700">Free</span>
              </div>

              <CouponForm value={couponInput} onChange={(value) => { setCouponInput(value); setCouponError('') }} onApply={handleApplyCoupon} onRemove={removeCoupon} applied={Boolean(couponCode)} code={couponCode} error={couponError} />
              {discount > 0 && <div className="mt-4 flex justify-between text-green-700"><span>Discount ({couponCode})</span><span className="font-semibold">-{formatINR(discount)}</span></div>}
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-4">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-extrabold text-orange-600">{formatINR(total)}</span>
              </div>

              <Link
                to="/checkout"
                className="mt-6 block rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 text-center text-lg font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600 active:scale-95"
              >
                Proceed to checkout {'\u2192'}
              </Link>

              <div className="mt-5 flex items-center justify-center gap-2 text-sm text-gray-500">
                <span>{'\u{1F512}'}</span> Secure checkout | 7-day easy returns
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}

export default Cart
