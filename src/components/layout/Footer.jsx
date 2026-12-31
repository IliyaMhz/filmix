import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUp, ArrowUpLeft, Clapperboard, Code } from 'lucide-react'
import { EASE_OUT } from '../../utils/motion.js'
import '../../styles/footer.css'

const GITHUB_URL = 'https://github.com/IliyaMhz'

const COLUMNS = [
  {
    title: 'گشت‌وگذار',
    links: [
      { to: '/discover', label: 'کشف فیلم' },
      { to: '/search', label: 'جست‌وجوی پیشرفته' },
      { to: '/compare', label: 'مقایسه‌ی فیلم‌ها' },
    ],
  },
  {
    title: 'برای تو',
    links: [
      { to: '/watchlist', label: 'کتابخانه‌ی من' },
      { to: '/quiz', label: 'کوییز سینمایی' },
      { to: '/radar', label: 'رادار فیلم' },
    ],
  },
]

const year = new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(
  new Date().getFullYear(),
)

function scrollToTop() {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="film-strip" aria-hidden="true" />

      <motion.div
        className="container site-footer-grid"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
      >
        <div className="site-footer-about">
          <Link to="/" className="site-footer-brand">
            <span className="site-footer-logo">
              <Clapperboard size={22} aria-hidden="true" />
            </span>
            فیلمیکس
          </Link>
          <p className="text-muted">
            از میان هزاران فیلم، آن یکی را که امشب حالت را خوب می‌کند پیدا کن.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav
            key={column.title}
            className="site-footer-column"
            aria-label={column.title}
          >
            <h2>{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="author-card"
        >
          <span className="author-icon">
            <Code size={22} aria-hidden="true" />
          </span>
          <span className="author-text">
            <span className="text-muted">طراحی و توسعه توسط</span>
            <strong>
              <bdi>Iliya</bdi>
            </strong>
            <bdi dir="ltr" className="author-handle">
              @IliyaMhz
            </bdi>
          </span>
          <ArrowUpLeft className="author-arrow" size={20} aria-hidden="true" />
        </a>
      </motion.div>

      <div className="container site-footer-bottom">
        <p>© {year} فیلمیکس</p>
        <p dir="ltr" lang="en">
          This product uses the TMDB API.
        </p>
        <button type="button" className="back-to-top" onClick={scrollToTop}>
          برگشت به بالا
          <ArrowUp size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="site-footer-watermark" aria-hidden="true" dir="ltr">
        FILMIX
      </p>
    </footer>
  )
}

export default Footer