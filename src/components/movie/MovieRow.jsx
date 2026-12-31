import { useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import MovieCard from './MovieCard.jsx'
import StateMessage from '../common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'

const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } }
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
}

function MovieRow({ title, fetcher, variant = 'poster', ranked = false }) {
  const { data, error, isLoading, retry } = useFetch(fetcher)
  const trackRef = useRef(null)
  const reduceMotion = useReducedMotion()

  // in RTL a negative offset moves forward
  const scroll = (direction) => {
    const track = trackRef.current
    track?.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section className="movie-row" aria-label={title} aria-busy={isLoading}>
      <div className="container movie-row-head">
        <h2>{title}</h2>
        <div className="movie-row-controls">
          <button type="button" aria-label="قبلی" onClick={() => scroll(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <button type="button" aria-label="بعدی" onClick={() => scroll(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      {error && <StateMessage message={error.message} onRetry={retry} />}
      {data?.length === 0 && <StateMessage message="فیلمی پیدا نشد." />}

      {isLoading && (
        <div className={`container movie-track is-${variant}`} aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => (
            <div key={index} className="skeleton movie-skeleton" />
          ))}
        </div>
      )}

      {data?.length > 0 && (
        <motion.ul
          ref={trackRef}
          className={`container movie-track is-${variant}`}
          variants={listVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
        >
          {data.map((movie, index) => (
            <motion.li key={movie.id} variants={itemVariants}>
              <MovieCard
                movie={movie}
                variant={variant}
                rank={ranked && index < 10 ? index + 1 : undefined}
              />
            </motion.li>
          ))}
        </motion.ul>
      )}
    </section>
  )
}

export default MovieRow