import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, CircleAlert } from 'lucide-react'
import { ToastContext } from './toastContext.js'
import '../styles/toast.css'

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Set())

  const showToast = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID()
    setToasts((list) => [...list.slice(-2), { id, message, type }])

    const timer = setTimeout(() => {
      setToasts((list) => list.filter((toast) => toast.id !== id))
      timers.current.delete(timer)
    }, 3000)
    timers.current.add(timer)
  }, [])

  useEffect(() => {
    const active = timers.current
    return () => active.forEach(clearTimeout)
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map(({ id, message, type }) => (
            <motion.div
              key={id}
              layout
              className={`toast is-${type}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              {type === 'success' ? (
                <CircleCheck size={18} aria-hidden="true" />
              ) : (
                <CircleAlert size={18} aria-hidden="true" />
              )}
              {message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export default ToastProvider