import { useState } from 'react'
import { Link } from 'react-router-dom'
import banner from '../assets/images/banner.png'
import ProductCard from '../components/ProductCard'
import products from '../Data/Products'
import SkeletonImage from '../components/SkeletonImage'

const features = [
  { icon: '🚚', title: 'Free Delivery', text: 'On all orders above ₹999' },
  { icon: '🔄', title: 'Easy Returns', text: '7-day hassle-free returns' },
  { icon: '🔒', title: 'Secure Payment', text: '100% safe & encrypted' },
  { icon: '🎧', title: '24/7 Support', text: 'We are always here to help' },
]

const categories = [
  { name: 'Fashion', emoji: '👗', color: 'from-pink-400 to-rose-500' },
  { name: 'Electronics', emoji: '📱', color: 'from-blue-400 to-indigo-500' },
  { name: 'Home & Living', emoji: '🛋️', color: 'from-green-400 to-emerald-500' },
  { name: 'Beauty', emoji: '💄', color: 'from-purple-400 to-fuchsia-500' },
  { name: 'Sports', emoji: '⚽', color: 'from-orange-400 to-red-500' },
  { name: 'Accessories', emoji: '⌚', color: 'from-yellow-400 to-amber-500' },
]

const featured = products.slice(0, 4)

const testimonials = [
  { name: 'Priya S.', text: 'Super fast delivery and the quality is amazing. Will shop again!' },
  { name: 'Arjun K.', text: 'Great prices and the return process was effortless.' },
  { name: 'Meena R.', text: 'Loved the collection. Customer support was very helpful.' },
]

const Home = () => {
  const [newsletterMessage, setNewsletterMessage] = useState('')

  return (
    <section className="w-full bg-gray-50">
      {/* Hero banner */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="relative overflow-hidden rounded-2xl shadow-lg">
          <SkeletonImage
            src={banner}
            alt="ShopEase shopping offers"
            containerClassName="h-48 w-full sm:h-72 md:h-[604px]"
            className="h-full w-full object-cover"
          />
          <Link
            to="/products"
            className="absolute left-[4%] bottom-[20%] bg-orange-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-orange-600 transition"
          >
            Shop Now →
          </Link>
        </div>
      </div>

      {/* Features strip */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition"
            >
              <span className="text-3xl">{f.icon}</span>
              <div>
                <h3 className="font-semibold text-gray-800">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shop by category */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Shop by Category</h2>
          <p className="text-gray-500 mt-2">Find exactly what you are looking for</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((c) => (
            <Link
              key={c.name}
              to="/products"
              className={`bg-gradient-to-br ${c.color} text-white rounded-2xl p-6 text-center shadow-md hover:-translate-y-1 hover:shadow-xl transition`}
            >
              <div className="text-5xl mb-3">{c.emoji}</div>
              <p className="font-semibold">{c.name}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured products */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Featured Products</h2>
            <p className="text-gray-500 mt-2">Hand-picked deals just for you</p>
          </div>
          <Link to="/products" className="text-orange-500 font-semibold hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Deal banner */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div>
            <p className="uppercase tracking-widest text-sm font-semibold opacity-90">
              Limited Time Offer
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-2">
              Flat 40% OFF on your first order
            </h2>
            <p className="mt-2 opacity-90">
              Use code <span className="font-bold bg-white/20 px-2 py-1 rounded">SHOP40</span> at checkout
            </p>
          </div>
          <Link
            to="/products"
            className="bg-white text-orange-600 font-bold px-8 py-3 rounded-lg hover:bg-gray-100 transition"
          >
            Grab the Deal
          </Link>
        </div>
      </div>

      {/* Testimonials */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">What Our Customers Say</h2>
          <p className="text-gray-500 mt-2">Loved by thousands of happy shoppers</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition">
              <div className="text-yellow-400 text-lg">★★★★★</div>
              <p className="text-gray-600 mt-3">“{t.text}”</p>
              <p className="mt-4 font-semibold text-gray-800">— {t.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter */}
      <div className="max-w-7xl mx-auto px-4 pb-16 pt-6">
        <div className="bg-gray-900 rounded-2xl p-10 text-center text-white">
          <h2 className="text-2xl md:text-3xl font-bold">Join the ShopEase Newsletter</h2>
          <p className="text-gray-400 mt-2">Get exclusive offers and new arrivals straight to your inbox.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setNewsletterMessage('Newsletter sign-up is not connected in this demo yet.')
            }}
            className="mt-6 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
          >
            <input
              type="email"
              required
              aria-label="Email address for newsletter"
              autoComplete="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-800 outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="submit"
              className="bg-orange-500 px-6 py-3 rounded-lg font-bold hover:bg-orange-600 transition"
            >
              Subscribe
            </button>
          </form>
          {newsletterMessage && <p role="status" className="mt-4 text-sm text-gray-300">{newsletterMessage}</p>}
        </div>
      </div>
    </section>
  )
}

export default Home

