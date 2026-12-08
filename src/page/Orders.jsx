import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { TRACKING_STEPS, formatShopDate, getOrderEstimatedDelivery, getTrackingStep } from '../utils/orderDates'
import SkeletonImage from '../components/SkeletonImage'

const statusStyle = (status = '') => {
  const value = status.toLowerCase()
  if (value.includes('cancel')) return 'bg-red-100 text-red-700'
  if (value.includes('deliver')) return 'bg-green-100 text-green-700'
  if (value.includes('ship') || value.includes('transit')) return 'bg-blue-100 text-blue-700'
  return 'bg-yellow-100 text-yellow-800'
}

const Orders = () => {
  const { orders, addItemsToCart, cancelOrder } = useCart()
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [confirmingOrderId, setConfirmingOrderId] = useState(null)
  const location = useLocation()
  const placedOrderId = location.state?.justPlaced
  const accountOrders = user
    ? orders.filter((order) => (order.accountEmail || order.customer.email) === user.email)
    : []

  const buyAgain = (order) => {
    addItemsToCart(order.items)
    showToast('Order items added to your cart')
    navigate('/cart')
  }

  const confirmCancellation = (order) => {
    cancelOrder(order.id)
    showToast(`Order ${order.id} cancelled`)
    setConfirmingOrderId(null)
  }

  return (
    <main className="min-h-screen bg-orange-50/60">
      {/* Heading banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 px-6 py-12 text-white">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-bold uppercase tracking-widest">
              Your account
            </p>
            <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
              Your <span className="text-yellow-300">orders</span> 📦
            </h1>
            <p className="mt-2 text-white/90">Review the status and details of your purchases.</p>
          </div>
          {user && accountOrders.length > 0 && (
            <div className="rounded-2xl bg-white/15 px-6 py-3 text-center backdrop-blur">
              <p className="text-3xl font-extrabold text-yellow-300">{accountOrders.length}</p>
              <p className="text-sm font-semibold">{accountOrders.length === 1 ? 'order' : 'orders'}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {placedOrderId && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 font-medium text-green-800"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-500 text-xl text-white">
              ✓
            </span>
            Order {placedOrderId} placed successfully. Thank you for shopping with ShopEase!
          </div>
        )}

        {!user ? (
          <section className="mx-auto max-w-md rounded-3xl border border-orange-100 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl">
              🔐
            </div>
            <h2 className="mt-5 text-2xl font-extrabold text-gray-900">Log in to view your orders</h2>
            <p className="mt-2 text-gray-500">Order history is linked to your account.</p>
            <Link
              to="/login"
              className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-7 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600"
            >
              Log in
            </Link>
          </section>
        ) : accountOrders.length === 0 ? (
          <section className="mx-auto max-w-md rounded-3xl border border-orange-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
            <div
              aria-hidden="true"
              className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl"
            >
              📭
            </div>
            <h2 className="mt-5 text-2xl font-extrabold text-gray-900">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-md text-gray-500">
              When you place an order, its details and status will show up here.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-7 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600"
            >
              Browse products →
            </Link>
          </section>
        ) : (
          <div className="space-y-6">
            {accountOrders.map((order) => (
              (() => {
                const cancelled = String(order.status).toLowerCase() === 'cancelled'
                const trackingStep = getTrackingStep(order.createdAt)
                const visibleStatus = cancelled ? 'Cancelled' : TRACKING_STEPS[trackingStep]
                const estimatedDelivery = getOrderEstimatedDelivery(order)
                return (
              <article
                key={order.id}
                className={`overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:shadow-lg hover:shadow-orange-100 ${
                  order.id === placedOrderId ? 'border-green-300 ring-4 ring-green-100' : 'border-orange-100'
                }`}
              >
                {/* Order header */}
                <div className="flex flex-wrap items-start justify-between gap-4 bg-gradient-to-r from-orange-50 to-red-50 px-6 py-5 sm:px-8">
                  <div>
                    <h2 className="text-lg font-extrabold text-gray-900">Order {order.id}</h2>
                    <p className="mt-1 text-sm text-gray-500">Order date: {formatShopDate(new Date(order.createdAt))}</p>
                    <p className="mt-1 text-sm font-semibold text-orange-700">Estimated delivery: {formatShopDate(estimatedDelivery)}</p>
                  </div>
                  <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${statusStyle(visibleStatus)}`}>
                    {visibleStatus}
                  </span>
                </div>

                <div className="px-6 pb-6 sm:px-8 sm:pb-8">
                  <div className="mb-5 overflow-x-auto rounded-2xl border border-orange-100 bg-white p-4" role="group" aria-label={`Tracking progress for order ${order.id}`}>
                    <ol className="grid min-w-[34rem] grid-cols-5" aria-label="Delivery steps">
                      {TRACKING_STEPS.map((step, index) => {
                        const complete = !cancelled && index < trackingStep
                        const current = !cancelled && index === trackingStep
                        return <li key={step} aria-current={current ? 'step' : undefined} className="relative flex flex-col items-center text-center">
                          {index > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-3 h-1 w-full ${!cancelled && index <= trackingStep ? 'bg-orange-500' : 'bg-gray-200'}`} />}
                          <span aria-hidden="true" className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-extrabold ${complete ? 'border-orange-500 bg-orange-500 text-white' : current ? 'border-yellow-400 bg-yellow-300 text-gray-900' : 'border-gray-300 bg-gray-100 text-gray-400'}`}>
                            {complete ? '✓' : index + 1}
                          </span>
                          <span className={`mt-2 max-w-24 text-xs font-semibold ${current ? 'text-gray-900' : complete ? 'text-orange-700' : 'text-gray-400'}`}>{step}</span>
                        </li>
                      })}
                    </ol>
                  </div>
                  {!cancelled && trackingStep <= 1 && (
                    <div className="mb-4">
                      {confirmingOrderId === order.id ? (
                        <div role="group" aria-label={`Confirm cancellation of order ${order.id}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                          <p className="flex-1 text-sm font-semibold text-red-800">Cancel this order? This action cannot be undone.</p>
                          <button type="button" onClick={() => confirmCancellation(order)} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700">Yes, cancel order</button>
                          <button type="button" onClick={() => setConfirmingOrderId(null)} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-bold text-gray-700 transition hover:bg-gray-50">Keep order</button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setConfirmingOrderId(order.id)} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50">Cancel order</button>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => buyAgain(order)}
                    className="mb-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-2.5 font-bold text-white shadow-sm transition hover:from-orange-600 hover:to-red-600 active:scale-95"
                  >
                    Buy again
                  </button>
                  <Link to={`/orders/${order.id}/invoice`} className="mb-3 ml-2 inline-flex rounded-xl border border-orange-200 px-5 py-2.5 font-bold text-orange-700 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500">Print invoice</Link>
                  {/* Items */}
                  <div className="divide-y divide-orange-100">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-4">
                        <SkeletonImage
                          src={item.image}
                          alt={item.name}
                          containerClassName="h-20 w-20 shrink-0 rounded-xl border border-orange-100"
                          className="h-full w-full object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                        </div>
                        <p className="text-lg font-extrabold text-orange-600">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Delivery + total */}
                  <div className="mt-2 grid gap-4 border-t border-orange-100 pt-5 text-sm sm:grid-cols-2">
                    <div className="rounded-2xl bg-orange-50/70 p-4">
                      <p className="font-bold text-gray-900">📍 Delivering to</p>
                      <p className="mt-1 leading-relaxed text-gray-600">
                        {order.customer.name}
                        <br />
                        {order.customer.address}, {order.customer.city} {order.customer.postalCode}
                        <br />
                        {order.customer.phone}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-orange-50/70 p-4 sm:text-right">
                      <p className="text-gray-600">💳 Payment: {order.paymentMethod}</p>
                      <p className="mt-2 text-sm font-semibold text-gray-500">Total</p>
                      <p className="text-2xl font-extrabold text-orange-600">
                        ₹{order.total.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
                )
              })()
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default Orders
