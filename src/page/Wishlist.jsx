import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useWishlist } from '../context/WishlistContext'

const Wishlist = () => {
  const { items } = useWishlist()

  return (
    <main className="min-h-screen bg-orange-50/60">
      {/* Heading banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 px-6 py-12 text-white">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-bold uppercase tracking-widest">
              Saved for later
            </p>
            <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">
              Your <span className="text-yellow-300">wishlist</span> ❤️
            </h1>
          </div>
          <div className="rounded-2xl bg-white/15 px-6 py-3 text-center backdrop-blur">
            <p className="text-3xl font-extrabold text-yellow-300">{items.length}</p>
            <p className="text-sm font-semibold">{items.length === 1 ? 'saved product' : 'saved products'}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {items.length ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <section className="mx-auto max-w-md rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-5xl">
              💔
            </div>
            <h2 className="mt-5 text-2xl font-extrabold text-gray-900">Your wishlist is empty for now</h2>
            <p className="mt-2 text-gray-500">Tap the heart on any product to save it here for later.</p>
            <Link
              to="/products"
              className="mt-6 inline-block rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-7 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:from-orange-600 hover:to-red-600"
            >
              Browse products →
            </Link>
          </section>
        )}
      </div>
    </main>
  )
}

export default Wishlist