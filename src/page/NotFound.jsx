import { Link } from 'react-router-dom'

const NotFound = () => (
  <main className="flex min-h-[70vh] items-center justify-center bg-orange-50/60 px-5 py-16">
    <section className="w-full max-w-xl rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-xl shadow-orange-100 sm:p-12">
      <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-orange-500">404 · Page not found</p>
      <h1 className="mt-3 text-4xl font-extrabold text-gray-900">Looks like this page took a wrong turn.</h1>
      <p className="mt-3 text-gray-600">The page may have moved, or the address may be incorrect.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-6 py-3 font-bold text-white shadow-md transition hover:from-orange-600 hover:to-red-600">Go to home</Link>
        <Link to="/products" className="rounded-xl border-2 border-orange-200 px-6 py-3 font-bold text-orange-700 transition hover:bg-orange-50">Browse products</Link>
      </div>
    </section>
  </main>
)

export default NotFound
