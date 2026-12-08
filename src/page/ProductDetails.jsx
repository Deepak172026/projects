import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import products from '../Data/Products'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useToast } from '../context/ToastContext'
import { ProductDetailsSkeleton, Spinner } from '../components/Loading'
import { calculateEstimatedDelivery, formatShopDate } from '../utils/orderDates'
import SkeletonImage from '../components/SkeletonImage'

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
  const [loading, setLoading] = useState(true)
  const [busyAction, setBusyAction] = useState('')
  const [pincode, setPincode] = useState(() => {
    try { return localStorage.getItem('shopease-last-pincode') || '' } catch { return '' }
  })
  const [deliveryResult, setDeliveryResult] = useState(false)
  const [pincodeError, setPincodeError] = useState('')
  const product = products.find((item) => item.id === Number(id))

  useEffect(() => {
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 350)
    return () => window.clearTimeout(timer)
  }, [id])

  if (product && loading) return <ProductDetailsSkeleton />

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
    setBusyAction('cart')
    window.setTimeout(() => {
      addToCart(product, quantity)
      showToast('Added to cart')
      navigate('/cart')
    }, 400)
  }

  const buyNow = () => {
    setBusyAction('checkout')
    window.setTimeout(() => {
      addToCart(product, quantity)
      showToast('Added to cart')
      navigate('/checkout')
    }, 400)
  }

  const checkDelivery = (event) => {
    event.preventDefault()
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeError('Enter a valid 6-digit pincode.')
      setDeliveryResult(false)
      showToast('Enter a valid 6-digit pincode.', 'error')
      return
    }
    try { localStorage.setItem('shopease-last-pincode', pincode.trim()) } catch { /* Storage is optional. */ }
    setPincodeError('')
    setDeliveryResult(true)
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
            <SkeletonImage
              src={product.image}
              alt={product.name}
              containerClassName="h-80 w-full md:h-full md:min-h-[28rem]"
              className="h-full w-full object-cover"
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

            <form onSubmit={checkDelivery} className="rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
              <label htmlFor="delivery-pincode" className="block text-sm font-bold text-gray-800">Check delivery</label>
              <div className="mt-2 flex gap-2">
                <input
                  id="delivery-pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={pincode}
                  onChange={(event) => { setPincode(event.target.value.replace(/\D/g, '').slice(0, 6)); setPincodeError(''); setDeliveryResult(false) }}
                  placeholder="6-digit pincode"
                  aria-invalid={Boolean(pincodeError)}
                  aria-describedby={pincodeError ? 'pincode-error' : deliveryResult ? 'delivery-result' : undefined}
                  className="min-w-0 flex-1 rounded-xl border-2 border-orange-100 bg-white px-3 py-2 text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
                <button type="submit" className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500">Check</button>
              </div>
              {pincodeError && <p id="pincode-error" role="alert" className="mt-2 text-sm font-semibold text-red-700">{pincodeError}</p>}
              {deliveryResult && <p id="delivery-result" role="status" className="mt-3 text-sm font-semibold text-gray-700">Delivery by <span className="text-orange-700">{formatShopDate(calculateEstimatedDelivery(new Date()))}</span> · <span className="text-green-700">Free delivery</span></p>}
            </form>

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
                disabled={Boolean(busyAction)}
                className="rounded-xl border-2 border-orange-500 py-3.5 text-lg font-bold text-orange-600 transition hover:bg-orange-50 active:scale-95"
              >
                {busyAction === 'cart' ? <Spinner label="Adding…" small /> : '🛒 Add to cart'}
              </button>
              <button
                onClick={buyNow}
                disabled={Boolean(busyAction)}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 py-3.5 text-lg font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600 active:scale-95"
              >
                {busyAction === 'checkout' ? <Spinner label="Preparing…" small /> : 'Buy now →'}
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
