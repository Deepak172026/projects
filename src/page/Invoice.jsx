import { Link, useParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatShopDate, getOrderEstimatedDelivery } from '../utils/orderDates'

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`

const Invoice = () => {
  const { orderId } = useParams()
  const { orders } = useCart()
  const order = orders.find((item) => item.id === orderId)

  if (!order) return (
    <main className="flex min-h-[65vh] items-center justify-center bg-orange-50/60 px-5 py-12">
      <section className="max-w-md rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-extrabold text-gray-900">Invoice unavailable</h1>
        <p className="mt-2 text-gray-600">We couldn’t find this order in your saved order history.</p>
        <Link to="/orders" className="mt-6 inline-flex rounded-xl bg-orange-500 px-5 py-3 font-bold text-white">Back to orders</Link>
      </section>
    </main>
  )

  const customer = order.customer || {}
  const deliveryDate = getOrderEstimatedDelivery(order)
  const subtotal = Number(order.subtotal ?? order.items?.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0)

  return (
    <main className="invoice-page min-h-screen bg-orange-50/60 px-4 py-10 sm:px-6">
      <article className="mx-auto max-w-4xl rounded-3xl border border-orange-100 bg-white p-6 shadow-lg sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-orange-100 pb-6">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-widest text-orange-600">ShopEase</p>
            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">Order invoice</h1>
            <p className="mt-2 break-all text-gray-600">Order {order.id}</p>
          </div>
          <div className="no-print flex gap-2">
            <button type="button" onClick={() => window.print()} className="rounded-xl bg-gray-900 px-5 py-3 font-bold text-white transition hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500">Print invoice</button>
            <Link to="/orders" className="rounded-xl border border-orange-200 px-5 py-3 font-bold text-orange-700 hover:bg-orange-50">Back</Link>
          </div>
        </header>

        <div className="grid gap-5 border-b border-orange-100 py-6 sm:grid-cols-3">
          <div><p className="text-xs font-bold uppercase tracking-wider text-gray-500">Order date</p><p className="mt-1 font-bold text-gray-900">{formatShopDate(new Date(order.createdAt))}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wider text-gray-500">Estimated delivery</p><p className="mt-1 font-bold text-gray-900">{formatShopDate(deliveryDate)}</p></div>
          <div><p className="text-xs font-bold uppercase tracking-wider text-gray-500">Payment</p><p className="mt-1 font-bold text-gray-900">{order.paymentMethod || '—'}</p></div>
        </div>

        <div className="grid gap-6 py-6 sm:grid-cols-2">
          <section><h2 className="font-extrabold text-gray-900">Billed to</h2><address className="mt-2 not-italic leading-relaxed text-gray-600">{customer.name}<br />{customer.email || order.accountEmail}<br />{customer.phone}</address></section>
          <section><h2 className="font-extrabold text-gray-900">Ship to</h2><address className="mt-2 not-italic leading-relaxed text-gray-600">{customer.name}<br />{customer.address}{customer.city ? `, ${customer.city}` : ''}{customer.postalCode ? ` ${customer.postalCode}` : ''}</address></section>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead><tr className="border-y border-orange-100 bg-orange-50 text-xs uppercase tracking-wide text-gray-600"><th className="px-3 py-3">Item</th><th className="px-3 py-3 text-right">Price</th><th className="px-3 py-3 text-right">Qty</th><th className="px-3 py-3 text-right">Amount</th></tr></thead>
            <tbody className="divide-y divide-orange-100">{(order.items || []).map((item) => <tr key={item.id}><td className="px-3 py-4 font-semibold text-gray-900">{item.name}</td><td className="px-3 py-4 text-right">{money(item.price)}</td><td className="px-3 py-4 text-right">{item.quantity}</td><td className="px-3 py-4 text-right font-bold">{money(item.price * item.quantity)}</td></tr>)}</tbody>
          </table>
        </div>

        <div className="ml-auto mt-6 max-w-sm space-y-3 rounded-2xl bg-orange-50 p-5 text-sm">
          <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          {order.couponCode && <div className="flex justify-between text-green-700"><span>Discount ({order.couponCode})</span><span>-{money(order.discount)}</span></div>}
          <div className="flex justify-between text-gray-600"><span>Shipping</span><span>Free</span></div>
          <div className="flex justify-between border-t border-orange-200 pt-3 text-base font-extrabold text-gray-900"><span>Total</span><span className="text-orange-600">{money(order.total)}</span></div>
        </div>
      </article>
    </main>
  )
}

export default Invoice
