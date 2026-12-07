import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const CART_STORAGE_KEY = 'shopease-cart'
const ORDERS_STORAGE_KEY = 'shopease-orders'
const COUPON_STORAGE_KEY = 'shopease-coupon'
const COUPON_CODE = 'SHOP40'

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => readStorage(CART_STORAGE_KEY, []))
  const [orders, setOrders] = useState(() => readStorage(ORDERS_STORAGE_KEY, []))
  const [couponCode, setCouponCode] = useState(() => readStorage(COUPON_STORAGE_KEY, ''))

  useEffect(() => localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems)), [cartItems])
  useEffect(() => localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders)), [orders])
  useEffect(() => localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(couponCode)), [couponCode])

  const addToCart = (product, quantity = 1) => {
    setCartItems((items) => {
      const existing = items.find((item) => item.id === product.id)
      return existing
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...items, { ...product, quantity }]
    })
  }

  const removeFromCart = (id) => setCartItems((items) => items.filter((item) => item.id !== id))
  const updateQuantity = (id, quantity) => {
    if (quantity < 1) return removeFromCart(id)
    setCartItems((items) => items.map((item) => item.id === id ? { ...item, quantity } : item))
  }
  const clearCart = () => {
    setCartItems([])
    setCouponCode('')
  }
  const applyCoupon = (code) => {
    if (code.trim().toUpperCase() !== COUPON_CODE) return false
    setCouponCode(COUPON_CODE)
    return true
  }
  const removeCoupon = () => setCouponCode('')
  const discount = couponCode === COUPON_CODE ? Math.round(cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 0.4) : 0
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const placeOrder = (customer, paymentMethod, accountEmail) => {
    if (!cartItems.length) return null
    const order = {
      id: `SE-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      customer,
      accountEmail,
      paymentMethod,
      status: 'Confirmed',
      items: cartItems.map((item) => ({ ...item })),
      subtotal: cartSubtotal,
      couponCode,
      discount,
      total: cartSubtotal - discount,
    }
    const nextOrders = [order, ...orders]
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]))
    } catch {
      // Keep the order available for this session even if storage is unavailable.
    }
    setOrders(nextOrders)
    setCartItems([])
    setCouponCode('')
    return order
  }

  const value = useMemo(() => ({
    cartItems,
    itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: cartSubtotal,
    couponCode,
    discount,
    total: cartSubtotal - discount,
    applyCoupon,
    removeCoupon,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    orders,
    placeOrder,
  }), [cartItems, orders, couponCode, discount, cartSubtotal])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider')
  return context
}

export default CartContext
