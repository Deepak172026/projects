import { Link, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const OrderSuccess = () => {
  const { id } = useParams()
  const { orders } = useCart()
  const order = orders.find((item) => item.id === id)

  if (!order) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-orange-50/60 px-6 py-16">
        <section className="max-w-md rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
          <h1 className="text-2xl font-extrabold text-gray-900">Order details unavailable</h1>
          <p className="mt-2 text-gray-500">You can still review your orders in your account.</p>
          <Link to="/orders" className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-bold text-white">View orders</Link>
        </section>
      </main>
    )
  }

  const deliveryDate = new Date(order.createdAt)
  deliveryDate.setDate(deliveryDate.getDate() + 5)

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-gradient-to-b from-orange-50 to-white px-4 py-14">
      <section className="w-full max-w-2xl overflow-hidden rounded-3xl border border-orange-100 bg-white text-center shadow-xl shadow-orange-100">
        <div className="bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 px-6 py-12 text-white">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-5xl" aria-hidden="true">🎉</div>
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-yellow-200">Order confirmed</p>
          <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Thank you for your order!</h1>
          <p className="mt-3 text-white/90">We’re getting your items ready.</p>
        </div>
        <div className="p-7 sm:p-10">
          <div className="grid gap-4 rounded-2xl bg-orange-50 p-5 text-left sm:grid-cols-2">
            <div><p className="text-xs font-bold uppercase tracking-wider text-gray-500">Order number</p><p className="mt-1 font-extrabold text-gray-900">{order.id}</p></div>
            <div><p className="text-xs font-bold uppercase tracking-wider text-gray-500">Estimated delivery</p><p className="mt-1 font-extrabold text-gray-900">{deliveryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
          </div>
          <p className="mt-5 text-gray-600">Order total: <span className="font-extrabold text-orange-600">₹{order.total.toLocaleString('en-IN')}</span></p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/orders" className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-bold text-white shadow-md">View my orders</Link>
            <Link to="/products" className="rounded-xl border-2 border-orange-200 px-6 py-3 font-bold text-orange-700 hover:bg-orange-50">Continue shopping</Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default OrderSuccess
