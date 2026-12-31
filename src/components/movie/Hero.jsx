import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Info, Pause, Play, Star } from 'lucide-react'
import StateMessage from '../common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { getFeatured, imageUrl } from '../../services/tmdb.js'
import { formatRating, formatYear } from '../../utils/format.js'
import '../../styles/hero.css'

const textGroup = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
  leave: { opacity: 0, transition: { duration: 0.2 } },
}
const textItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

function Hero() {
  const { data, error, isLoading, retry } = useFetch(getFeatured)
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [stopped, setStopped] = useState(false)
  const reduceMotion = useReducedMotion()

  const count = data?.length ?? 0
  const autoPlay = !hovered && !focused && !stopped && !reduceMotion

  useEffect(() => {
    if (!autoPlay || count < 2) return undefined
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), 7000)
    return () => clearTimeout(timer)
  }, [index, count, autoPlay])

  if (isLoading) return <div className="hero skeleton" aria-hidden="true" />
  if (error) return <StateMessage message={error.message} onRetry={retry} />
  if (!count) return null

  const movie = data[index % count]
  const move = (step) => setIndex((i) => (i + step + count) % count)

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="فیلم‌های ویژه"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={movie.id}
          className="hero-backdrop"
          src={imageUrl(movie.backdrop_path, 'w1280')}
          srcSet={`${imageUrl(movie.backdrop_path, 'w780')} 780w, ${imageUrl(movie.backdrop_path, 'w1280')} 1280w`}
          sizes="100vw"
          alt=""
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      </AnimatePresence>
      <div className="hero-shade" />

      <div className="container hero-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            className="hero-text"
            variants={textGroup}
            initial="hidden"
            animate="show"
            exit="leave"
          >
            <motion.h1 variants={textItem}>
              <bdi>{movie.title}</bdi>
            </motion.h1>
            <motion.div variants={textItem} className="hero-meta">
              <span className="hero-rating">
                <Star size={15} fill="currentColor" aria-label="امتیاز" />
                {formatRating(movie.vote_average, movie.vote_count)}
              </span>
              <span>{formatYear(movie.release_date)}</span>
              {movie.genreNames.map((name) => (
                <span key={name} className="hero-genre">
                  {name}
                </span>
              ))}
            </motion.div>
            <motion.p variants={textItem} className="hero-overview" dir="auto">
              {movie.overview}
            </motion.p>
            <motion.div variants={textItem} className="hero-actions">
              <Link to={`/movie/${movie.id}`} className="btn btn-primary">
                <Info size={18} aria-hidden="true" />
                جزئیات فیلم
              </Link>
              <Link to="/discover" className="btn btn-ghost">
                کشف بیشتر
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="hero-controls">
          <button type="button" aria-label="اسلاید قبلی" onClick={() => move(-1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <button type="button" aria-label="اسلاید بعدی" onClick={() => move(1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={stopped ? 'پخش خودکار' : 'توقف پخش خودکار'}
            onClick={() => setStopped((value) => !value)}
          >
            {stopped ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <div className="hero-dots">
            {data.map((item, i) => (
              <button
                key={item.id}
                type="button"
                className={i === index ? 'is-active' : ''}
                aria-label={item.title}
                aria-current={i === index}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero