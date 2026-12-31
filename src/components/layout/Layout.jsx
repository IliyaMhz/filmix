import { Suspense, useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import ErrorBoundary from '../common/ErrorBoundary.jsx'
import { pageVariants } from '../../utils/motion.js'
import '../../styles/layout.css'
import '../../styles/library.css'

const TITLES = {
  '/': 'کشف فیلم',
  '/search': 'جست‌وجو',
  '/discover': 'کشف بر اساس سلیقه',
  '/compare': 'مقایسه',
  '/quiz': 'کوییز',
  '/radar': 'رادار',
  '/watchlist': 'کتابخانه',
}

function Layout() {
  const { pathname } = useLocation()
  const outlet = useOutlet()

  useEffect(() => {
    document.title = `${TITLES[pathname] ?? 'Filmix'} | فیلمیکس`
  }, [pathname])

  return (
    <div className="app">
      <a href="#main" className="skip-link">
        پرش به محتوا
      </a>
      <Header />

      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => window.scrollTo(0, 0)}
      >
        <motion.main
          key={pathname}
          id="main"
          tabIndex={-1}
          className="main"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <ErrorBoundary>
            <Suspense
              fallback={
                <div className="container">
                  <div className="skeleton" style={{ height: '20rem' }} />
                </div>
              }
            >
              {outlet}
            </Suspense>
          </ErrorBoundary>
        </motion.main>
      </AnimatePresence>

      <Footer />
    </div>
  )
}

export default Layout