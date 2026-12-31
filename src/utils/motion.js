export const EASE_OUT = [0.22, 1, 0.36, 1]

export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.18, ease: EASE_OUT },
  },
}

export const menuVariants = {
  closed: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.18, ease: EASE_OUT },
  },
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: EASE_OUT },
  },
}