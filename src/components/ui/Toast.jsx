import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'
import { useState, useEffect } from 'react'

// Simple global event-based toast system
export function toast(message, type = 'success') {
  window.dispatchEvent(new CustomEvent('daymark-toast', { detail: { message, type } }))
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const handleToast = (e) => {
      const id = Date.now()
      setToasts((prev) => [...prev, { id, ...e.detail }])
      
      // Auto remove after 3 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3000)
    }

    window.addEventListener('daymark-toast', handleToast)
    return () => window.removeEventListener('daymark-toast', handleToast)
  }, [])

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-xl shadow-card border min-w-[280px]
              ${t.type === 'error' 
                ? 'bg-ink-900 border-danger-500/30 text-danger-400' 
                : 'bg-ink-900 border-accent-500/30 text-white'}
            `}
          >
            {t.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5 text-accent-400" />}
            <span className="text-sm font-medium flex-1">{t.message}</span>
            <button 
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-ink-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}