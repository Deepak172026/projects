import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

const Logo = () => (
  <svg viewBox="0 0 64 64" className="h-10 w-10 drop-shadow" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#fff" />
    <path d="M22 26v-4a10 10 0 0 1 20 0v4" fill="none" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
    <path d="M15 26h34l-2.5 24a4 4 0 0 1-4 3.6H21.5a4 4 0 0 1-4-3.6z" fill="#F97316" />
    <path
      d="M37.5 34.5c-1.2-1.6-3.2-2.4-5.5-2.4-3 0-5 1.5-5 3.7 0 5.2 11 2.7 11 8.2 0 2.4-2.3 4-5.6 4-2.6 0-4.8-.9-6.1-2.6"
      fill="none"
      stroke="#fff"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Badge = ({ count }) =>
  count > 0 ? (
    <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-yellow-400 px-1.5 py-0.5 text-xs font-extrabold text-gray-900">
      {count}
    </span>
  ) : null

const Navbar = () => {
  const { itemCount } = useCart()
  const { items } = useWishlist()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/products', label: 'Products' },
    { to: '/wishlist', label: 'Wishlist', count: items.length },
    { to: '/cart', label: 'Cart', count: itemCount },
    { to: '/orders', label: 'Orders' },
  ]

  const linkClass = ({ isActive }) =>
    `flex items-center rounded-full px-4 py-2 font-semibold transition ${
      isActive ? 'bg-white text-orange-600 shadow' : 'text-white/95 hover:bg-white/20'
    }`

  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const closeMenu = () => setOpen(false)

  const authArea = user ? (
    <>
      <Link
        to="/profile"
        onClick={closeMenu}
        className="flex items-center gap-2 rounded-full bg-white/15 py-1 pl-1 pr-4 font-semibold transition hover:bg-white/25"
      >
        <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-yellow-400 text-sm font-extrabold text-gray-900">
          {user.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : initials}
        </span>
        <span className="max-w-28 truncate">Hi, {user.name.split(' ')[0]}</span>
      </Link>
      <button
        onClick={() => {
          logout()
          closeMenu()
        }}
        className="rounded-full bg-gray-900 px-5 py-2 font-bold text-yellow-300 transition hover:bg-black"
      >
        Log out
      </button>
    </>
  ) : (
    <>
      <Link
        to="/login"
        onClick={closeMenu}
        className="rounded-full border-2 border-white/80 px-5 py-1.5 font-bold transition hover:bg-white hover:text-orange-600"
      >
        Log in
      </Link>
      <Link
        to="/register"
        onClick={closeMenu}
        className="rounded-full bg-yellow-400 px-5 py-2 font-extrabold text-gray-900 shadow transition hover:bg-yellow-300"
      >
        Register
      </Link>
    </>
  )

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-orange-500 via-orange-500 to-red-600 text-white shadow-lg shadow-orange-900/20">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2.5">
          <Logo />
          <span className="text-2xl font-extrabold tracking-tight">
            Shop<span className="text-yellow-300">Ease</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
              <Badge count={link.count} />
            </NavLink>
          ))}
        </div>

        {/* Desktop auth */}
        <div className="hidden items-center gap-3 text-sm md:flex">{authArea}</div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-2xl transition hover:bg-white/25 md:hidden"
        >
          {open ? '✕' : '☰'}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-navigation" className="border-t border-white/20 bg-orange-600/95 px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} onClick={closeMenu} className={linkClass}>
                {link.label}
                <Badge count={link.count} />
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/20 pt-4">{authArea}</div>
        </div>
      )}
    </header>
  )
}

export default Navbar
