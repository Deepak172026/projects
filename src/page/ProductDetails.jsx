import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import products from '../Data/Products'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'

const perks = [
  { icon: '🚚', title: 'Free Delivery', text: 'On orders above ₹999' },
  { icon: '🔄', title: 'Easy Returns', text: '7-day returns' },
  { icon: '🔒', title: 'Secure Payment', text: '100% safe' },
]

const ProductDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { toggleWishlist, isSaved } = useWishlist()
  const { showToast } = useToast()
  const [quantity, setQuantity] = useState(1)
  const product = products.find((item) => item.id === Number(id))

  if (!product)
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-orange-50/60 px-6 py-16">
        <div className="max-w-sm rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">🔍</div>
          <h1 className="mt-4 text-2xl font-extrabold text-gray-900">Product not found</h1>
          <p className="mt-2 text-gray-500">The product you are looking for does not exist.</p>
          <Link
            to="/products"
            className="mt-6 inline-block rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-bold text-white shadow transition hover:from-orange-600 hover:to-red-600"
          >
            Return to products
          </Link>
        </div>
      </main>
    )

  const saved = isSaved(product.id)

  const addAndOpenCart = () => {
    addToCart(product, quantity)
    showToast('Added to cart')
    navigate('/cart')
  }

  const buyNow = () => {
    addToCart(product, quantity)
    showToast('Added to cart')
    navigate('/checkout')
  }

  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Breadcrumb */}
        <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
          <Link to="/" className="transition hover:text-orange-600">Home</Link>
          <span>/</span>
          <Link to="/products" className="transition hover:text-orange-600">Products</Link>
          <span>/</span>
          <span className="font-semibold text-gray-800">{product.name}</span>
        </nav>

        <div className="grid gap-10 rounded-3xl border border-orange-100 bg-white p-5 shadow-lg shadow-orange-100 md:grid-cols-2 md:p-8">
          {/* Image */}
          <div className="relative overflow-hidden rounded-2xl bg-orange-50">
            <img
              src={product.image}
              alt={product.name}
              className="h-80 w-full object-cover md:h-full md:min-h-[28rem]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow">
              {product.category}
            </span>
            <button
              type="button"
              onClick={() => { toggleWishlist(product); showToast(saved ? 'Removed from wishlist' : 'Saved to wishlist') }}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={saved}
              className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full text-xl shadow-md transition hover:scale-110 ${
                saved ? 'bg-red-500 text-white' : 'bg-white text-red-500 hover:bg-red-50'
              }`}
            >
              {saved ? '♥' : '♡'}
            </button>
          </div>

          {/* Info */}
          <div className="flex flex-col justify-center gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-orange-500">{product.category}</p>
              <h1 className="mt-1 text-3xl font-extrabold text-gray-900 md:text-4xl">{product.name}</h1>
              <div className="mt-3 flex items-center gap-2 text-sm">
                <span className="tracking-wider text-yellow-400">★★★★★</span>
                <span className="rounded-full bg-green-100 px-3 py-0.5 text-xs font-bold text-green-700">In stock</span>
              </div>
            </div>

            <p className="leading-7 text-gray-600">
              A quality {product.category.toLowerCase()} essential, selected for everyday use. Enjoy thoughtful design
              and reliable performance from ShopEase.
            </p>

            <p className="text-4xl font-extrabold text-orange-600">₹{product.price.toLocaleString('en-IN')}</p>

            {/* Quantity */}
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-bold text-gray-800">Quantity</span>
              <div className="flex items-center overflow-hidden rounded-xl border-2 border-orange-200">
                <button
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="h-11 w-11 text-xl font-bold text-orange-600 transition hover:bg-orange-50"
                >
                  −
                </button>
                <span className="min-w-12 text-center text-lg font-bold">{quantity}</span>
                <button
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((value) => value + 1)}
                  className="h-11 w-11 text-xl font-bold text-orange-600 transition hover:bg-orange-50"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-orange-50 px-5 py-4">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="text-2xl font-extrabold text-gray-900">
                ₹{(product.price * quantity).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={addAndOpenCart}
                className="rounded-xl border-2 border-orange-500 py-3.5 text-lg font-bold text-orange-600 transition hover:bg-orange-50 active:scale-95"
              >
                🛒 Add to cart
              </button>
              <button
                onClick={buyNow}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 py-3.5 text-lg font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600 active:scale-95"
              >
                Buy now →
              </button>
            </div>

            {/* Perks */}
            <div className="grid grid-cols-3 gap-3 border-t border-orange-100 pt-5">
              {perks.map((perk) => (
                <div key={perk.title} className="text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-xl">
                    {perk.icon}
                  </div>
                  <p className="mt-2 text-sm font-bold text-gray-800">{perk.title}</p>
                  <p className="text-xs text-gray-500">{perk.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default ProductDetails
