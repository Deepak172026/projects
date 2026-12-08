import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'
import { Spinner } from './Loading'
import SkeletonImage from './SkeletonImage'

const ProductCard = ({ product }) => {
  const { addToCart } = useCart()
  const { toggleWishlist, isSaved } = useWishlist()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [busyAction, setBusyAction] = useState('')
  const saved = isSaved(product.id)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-orange-200">
      {/* Image */}
      <div className="relative overflow-hidden bg-orange-50">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
          <SkeletonImage
            src={product.image}
            alt={product.name}
            containerClassName="h-56 w-full"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          />
        </Link>

        <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow">
          {product.category}
        </span>

        <button
          onClick={() => { toggleWishlist(product); showToast(saved ? 'Removed from wishlist' : 'Saved to wishlist') }}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={saved}
          type="button"
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-xl shadow-md transition hover:scale-110 ${
            saved ? 'bg-red-500 text-white' : 'bg-white text-red-500 hover:bg-red-50'
          }`}
        >
          {saved ? '♥' : '♡'}
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 min-h-14 text-lg font-bold leading-snug text-gray-900">
          <Link to={`/product/${product.id}`} className="transition hover:text-orange-600">
            {product.name}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-gray-600">
          {product.description}
        </p>

        <div className="mt-2 flex items-center justify-between">
          <p className="text-2xl font-extrabold text-orange-600">₹{product.price.toLocaleString('en-IN')}</p>
          <span className="rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-bold text-yellow-800">★ Top pick</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            disabled={Boolean(busyAction)}
            onClick={() => {
              setBusyAction('cart')
              window.setTimeout(() => { addToCart(product); showToast('Added to cart'); setBusyAction('') }, 400)
            }}
            className="rounded-xl border-2 border-orange-500 py-2.5 font-bold text-orange-600 transition hover:bg-orange-50 active:scale-95"
          >
            {busyAction === 'cart' ? <Spinner label="Adding…" small /> : 'Add to cart'}
          </button>
          <button
            onClick={() => {
              setBusyAction('checkout')
              window.setTimeout(() => {
                addToCart(product)
                showToast('Added to cart')
                navigate('/checkout')
              }, 400)
            }}
            disabled={Boolean(busyAction)}
            className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 py-2.5 font-bold text-white shadow-sm transition hover:from-orange-600 hover:to-red-600 active:scale-95"
          >
            {busyAction === 'checkout' ? <Spinner label="Preparing…" small /> : 'Buy now'}
          </button>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-4 flex items-center justify-center gap-1 rounded-xl bg-gray-900 py-2.5 text-center font-semibold text-yellow-300 transition hover:bg-black"
        >
          View details <span className="transition group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </article>
  )
}

export default ProductCard
