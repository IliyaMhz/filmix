import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Clapperboard, Menu, Search, X } from 'lucide-react'
import { NAV_ITEMS } from '../../utils/navigation.js'
import { menuVariants } from '../../utils/motion.js'

function Header() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [previousPath, setPreviousPath] = useState(pathname)

  // close the menu whenever the route changes
  if (pathname !== previousPath) {
    setPreviousPath(pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <Clapperboard size={26} aria-hidden="true" />
          <span>فیلمیکس</span>
        </Link>

        <nav className="desktop-nav" aria-label="منوی اصلی">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className="nav-link"
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="nav-indicator"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link to="/search" className="icon-btn" aria-label="جست‌وجوی فیلم">
            <Search size={20} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            className="mobile-nav"
            aria-label="منوی موبایل"
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className="mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header