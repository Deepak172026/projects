import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { CartProvider } from './context/CartContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { WishlistProvider } from './context/WishlistContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

createRoot(document.getElementById('root')).render(
 <BrowserRouter>
   <ToastProvider>
     <AuthProvider>
       <WishlistProvider>
         <CartProvider>
           <App />
         </CartProvider>
       </WishlistProvider>
     </AuthProvider>
   </ToastProvider>
 </BrowserRouter>
)
