
import { Routes, Route, useLocation } from 'react-router-dom'

import Navbar from './components/Navbar'
import SnowFall from './components/SnowFall'
import SnowflakeCursor from './components/SnowflakeCursor'

import Home from './page/Home'
import Products from './page/Products'
import ProductDetails from './page/ProductDetails'
import Cart from './page/Cart'
import Checkout from './page/Checkout'
import Orders from './page/Orders'
import OrderSuccess from './page/OrderSuccess'
import Register from './page/Register'
import Login from './page/Login'
import ForgotPassword from './page/ForgotPassword'
import Profile from './page/Profile'
import Wishlist from './page/Wishlist'
import { SiteFooter, StorePages } from './page/StorePages'
import Invoice from './page/Invoice'
import NotFound from './page/NotFound'
import ProtectedRoute from './components/ProtectedRoute'

const App = () => {
  const location = useLocation()
  return (
    <>
      <Navbar />
      <SnowFall />
      <SnowflakeCursor />

      
      <div key={location.pathname} className="route-transition">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order-success/:id" element={<OrderSuccess />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:orderId/invoice" element={<Invoice />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="/about" element={<StorePages />} />
        <Route path="/contact" element={<StorePages />} />
        <Route path="/faq" element={<StorePages />} />
        <Route path="/privacy" element={<StorePages />} />
        <Route path="/terms" element={<StorePages />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </div>
      <SiteFooter />
    </>
  )
}

export default App
