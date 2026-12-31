import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown } from 'lucide-react'
import '../../styles/select.css'

function Select({ label, value, options, onChange, disabled, hideLabel }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const listId = useId()

  const selected =
    options.find(([key]) => String(key) === String(value)) ?? options[0]
  const expanded = open && !disabled

  useEffect(() => {
    if (!expanded) return undefined

    listRef.current?.querySelector('[aria-selected="true"]')?.focus()

    const closeOutside = (event) => {
      if (!rootRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [expanded])

  const close = () => {
    setOpen(false)
    triggerRef.current.focus()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Tab') return setOpen(false)
    if (event.key === 'Escape') return close()

    const items = [...listRef.current.querySelectorAll('[role="option"]')]
    const current = items.indexOf(document.activeElement)
    const targets = {
      ArrowDown: Math.min(current + 1, items.length - 1),
      ArrowUp: Math.max(current - 1, 0),
      Home: 0,
      End: items.length - 1,
    }

    if (event.key in targets) {
      event.preventDefault()
      items[targets[event.key]].focus()
    }
  }

  return (
    <div className="select" ref={rootRef}>
      {!hideLabel && <span className="select-label">{label}</span>}
      <div className="select-anchor">
        <button
          ref={triggerRef}
          type="button"
          className="select-trigger"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={expanded}
          aria-controls={expanded ? listId : undefined}
          aria-label={`${label}: ${selected?.[1] ?? ''}`}
          onClick={() => setOpen((state) => !state)}
        >
          <span>{selected?.[1]}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={label}
              className="select-list"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              onKeyDown={handleKeyDown}
            >
              {options.map(([key, text]) => {
                const active = key === selected?.[0]
                return (
                  <li key={key} role="presentation">
                    <button
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={active}
                      onClick={() => {
                        onChange(String(key))
                        close()
                      }}
                    >
                      {text}
                      {active && <Check size={16} aria-hidden="true" />}
                    </button>
                  </li>
                )
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Select