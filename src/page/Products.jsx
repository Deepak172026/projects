import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { ProductSkeleton } from '../components/Loading'
import products from '../Data/Products'

const categories = ['All', ...new Set(products.map((product) => product.category))]

const Products = () => {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('default')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(timer)
  }, [])

  const filteredProducts = products
    .filter((product) => `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(search.trim().toLowerCase()))
    .filter((product) => category === 'All' || product.category === category)
    .sort((a, b) => {
      if (sort === 'low') return a.price - b.price
      if (sort === 'high') return b.price - a.price
      if (sort === 'name') return a.name.localeCompare(b.name)
      return 0
    })

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setSort('default')
  }

  return (
    <div className="min-h-screen bg-orange-50/60">
      {/* Heading banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 px-6 py-14 text-center text-white">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-white/10" />
        <div className="relative">
          <p className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-bold uppercase tracking-widest">
            ShopEase Store
          </p>
          <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
            Our <span className="text-yellow-300">Products</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-white/90">
            Discover amazing products at the best prices.
          </p>

          {/* Search */}
          <div className="mx-auto mt-8 max-w-xl">
            <div className="flex items-center gap-3 rounded-2xl bg-white p-2 pl-5 shadow-xl shadow-orange-900/20">
              <span className="text-xl text-orange-500">🔍</span>
              <input
                type="text"
                placeholder="Search products..."
                aria-label="Search products"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent py-2 text-gray-800 outline-none placeholder:text-gray-400"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 font-bold text-orange-600 transition hover:bg-orange-100"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                  category === item
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md shadow-orange-200'
                    : 'border border-orange-200 bg-white text-gray-700 hover:border-orange-400 hover:text-orange-600'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 text-sm font-semibold text-gray-700">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border-2 border-orange-200 bg-white px-4 py-2 font-medium outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
            >
              <option value="default">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>

        {!loading && <p className="mb-6 text-sm text-gray-500" role="status" aria-live="polite">
          Showing <span className="font-bold text-gray-900">{filteredProducts.length}</span>{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'}
        </p>}

        {/* Products */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }, (_, index) => <ProductSkeleton key={index} />)
            : filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {!loading && filteredProducts.length === 0 && (
          <div className="mx-auto mt-6 max-w-md rounded-3xl border border-orange-100 bg-white p-10 text-center shadow-sm">
            <div className="text-5xl">🛍️</div>
            <p className="mt-4 text-xl font-extrabold text-gray-900">No products found!</p>
            <p className="mt-1 text-gray-500">Try a different search or category.</p>
            <button
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-bold text-white shadow transition hover:from-orange-600 hover:to-red-600"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Products
