import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'

function TrailerModal({ videoKey, title, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="trailer-dialog"
      aria-label={`تریلر ${title}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="trailer-bar">
          <a
            href={`https://www.youtube.com/watch?v=${videoKey}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            باز کردن در یوتیوب
          </a>
          <button type="button" className="icon-btn" aria-label="بستن" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1`}
          title={`تریلر ${title}`}
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
        />
      </motion.div>
    </dialog>
  )
}

export default TrailerModal