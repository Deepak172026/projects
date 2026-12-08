import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { calculateEstimatedDelivery, toDateKey } from '../utils/orderDates'

const CartContext = createContext(null)
const CART_STORAGE_KEY = 'shopease-cart'
const ORDERS_STORAGE_KEY = 'shopease-orders'
const COUPON_STORAGE_KEY = 'shopease-coupon'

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

  const addItemsToCart = (productsToAdd = []) => {
    if (!Array.isArray(productsToAdd) || productsToAdd.length === 0) return
    setCartItems((items) => productsToAdd.reduce((currentItems, product) => {
      const quantity = Math.max(1, Number(product.quantity) || 1)
      const existing = currentItems.find((item) => item.id === product.id)
      return existing
        ? currentItems.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...currentItems, { ...product, quantity }]
    }, items))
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
  const validateCoupon = (code, accountEmail = '') => {
    const normalizedCode = String(code || '').trim().toUpperCase()
    if (!['SHOP40', 'XMAS40'].includes(normalizedCode)) return { success: false, message: 'Enter a valid code: SHOP40 or XMAS40.' }
    const email = String(accountEmail || '').trim().toLowerCase()
    const accountOrders = email
      ? orders.filter((order) => String(order.accountEmail || order.customer?.email || '').toLowerCase() === email)
      : []
    if (accountOrders.some((order) => order.couponCode === normalizedCode)) {
      return { success: false, message: `${normalizedCode} has already been used on this account.` }
    }
    if (normalizedCode === 'SHOP40' && accountOrders.length > 0) {
      return { success: false, message: 'SHOP40 is only available on your first order.' }
    }
    return { success: true, code: normalizedCode }
  }
  const applyCoupon = (code, accountEmail) => {
    const result = validateCoupon(code, accountEmail)
    if (result.success) setCouponCode(result.code)
    return result
  }
  const removeCoupon = () => setCouponCode('')
  const cancelOrder = (id) => {
    setOrders((currentOrders) => currentOrders.map((order) => {
      if (order.id !== id || !['placed', 'packed', 'confirmed'].includes(String(order.status).toLowerCase())) return order
      return { ...order, status: 'Cancelled' }
    }))
  }
  const discount = couponCode ? Math.round(cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 0.4) : 0
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const placeOrder = (customer, paymentMethod, accountEmail) => {
    if (!cartItems.length) return null
    if (couponCode) {
      const couponValidation = validateCoupon(couponCode, accountEmail)
      if (!couponValidation.success) return { error: couponValidation.message }
    }
    const createdAt = new Date().toISOString()
    const order = {
      id: `SE-${Date.now().toString(36).toUpperCase()}`,
      createdAt,
      estimatedDelivery: toDateKey(calculateEstimatedDelivery(createdAt)),
      customer,
      accountEmail,
      paymentMethod,
      status: 'Placed',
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
    validateCoupon,
    removeCoupon,
    cancelOrder,
    addToCart,
    addItemsToCart,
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
