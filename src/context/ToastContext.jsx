import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext(null)
let nextToastId = 0

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const dismissToast = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), [])
  const showToast = useCallback((message, kind = 'success') => {
    const id = ++nextToastId
    setToasts((current) => [...current, { id, message, kind }])
    window.setTimeout(() => dismissToast(id), 2800)
  }, [dismissToast])
  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-20 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div key={toast.id} role={toast.kind === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${toast.kind === 'error' ? 'bg-red-600' : 'bg-gray-900'}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within a ToastProvider')
  return context
}
