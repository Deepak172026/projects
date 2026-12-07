import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const WishlistContext = createContext(null)
const KEY = 'shopease-wishlist'
const readWishlist = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

export const WishlistProvider = ({ children }) => {
  const [items, setItems] = useState(readWishlist)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(items)), [items])
  const toggleWishlist = (product) => setItems((saved) => saved.some((item) => item.id === product.id)
    ? saved.filter((item) => item.id !== product.id)
    : [...saved, product])
  const value = useMemo(() => ({ items, toggleWishlist, isSaved: (id) => items.some((item) => item.id === id) }), [items])
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export const useWishlist = () => {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider')
  return context
}
