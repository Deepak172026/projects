import { useCart } from '../context/CartContext'
import SkeletonImage from './SkeletonImage'

const formatINR = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(amount)

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart()

  return (
    <article className="flex flex-col gap-4 border-b border-gray-100 py-5 sm:flex-row sm:items-center">
      <SkeletonImage src={item.image} alt={item.name} containerClassName="h-24 w-24 shrink-0 rounded-lg" className="h-full w-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-teal-700">{item.category}</p>
        <h3 className="mt-1 font-semibold text-gray-900">{item.name}</h3>
        <p className="mt-1 font-semibold text-orange-600">{formatINR(item.price)}</p>
      </div>
      <div className="flex items-center gap-3">
        <button aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="h-9 w-9 rounded border border-gray-300 hover:bg-gray-50">{'\u2212'}</button>
        <span className="min-w-5 text-center">{item.quantity}</span>
        <button aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="h-9 w-9 rounded border border-gray-300 hover:bg-gray-50">+</button>
      </div>
      <p className="w-28 text-right font-semibold text-gray-900">{formatINR(item.price * item.quantity)}</p>
      <button onClick={() => removeFromCart(item.id)} className="text-sm font-medium text-red-600 hover:text-red-800">Remove</button>
    </article>
  )
}

export default CartItem
