import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Dices, Shuffle } from 'lucide-react'
import { imageUrl } from '../../services/tmdb.js'
import { formatRating, formatYear } from '../../utils/format.js'

const SIZE = 8

function Wheel({ movies }) {
  const [pool, setPool] = useState(() => movies.slice(0, SIZE))
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState(null)
  const pending = useRef(null)
  const step = 360 / pool.length

  const spin = () => {
    const index = Math.floor(Math.random() * pool.length)
    const target = (360 - index * step) % 360
    pending.current = pool[index]
    setWinner(null)
    setSpinning(true)
    setRotation((current) => current + 1800 + ((target - (current % 360) + 360) % 360))
  }

  const finish = () => {
    if (!pending.current) return
    setWinner(pending.current)
    pending.current = null
    setSpinning(false)
  }

  const reshuffle = () => {
    setPool([...movies].sort(() => Math.random() - 0.5).slice(0, SIZE))
    setWinner(null)
  }

  return (
    <div className="wheel-section">
      <div className="wheel">
        <span className="wheel-pointer" aria-hidden="true" />
        <motion.div
          className="wheel-disc"
          style={{
            background: `repeating-conic-gradient(from ${-step / 2}deg, #1a2336 0 ${step}deg, #111827 0 ${step * 2}deg)`,
          }}
          animate={{ rotate: rotation }}
          transition={{ duration: 4.5, ease: [0.12, 0.8, 0.15, 1] }}
          onAnimationComplete={finish}
        >
          {pool.map((movie, i) => (
            <div
              key={movie.id}
              className="wheel-item"
              style={{
                transform: `translate(-50%, -50%) rotate(${i * step}deg) translateY(calc(var(--wheel) * -0.34))`,
              }}
            >
              {movie.poster_path ? (
                <img src={imageUrl(movie.poster_path, 'w154')} alt={movie.title} />
              ) : (
                <bdi>{movie.title}</bdi>
              )}
            </div>
          ))}
        </motion.div>
        <button type="button" className="wheel-button" onClick={spin} disabled={spinning}>
          <Dices size={24} aria-hidden="true" />
          بچرخان
        </button>
      </div>

      <div className="wheel-result" aria-live="polite">
        <h2>امشب چی ببینم؟</h2>
        <AnimatePresence mode="wait">
          {winner ? (
            <motion.div
              key={winner.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <p className="wheel-title">
                <bdi>{winner.title}</bdi>
              </p>
              <p className="text-muted">
                {formatYear(winner.release_date)} · امتیاز{' '}
                {formatRating(winner.vote_average, winner.vote_count)}
              </p>
              <Link to={`/movie/${winner.id}`} className="btn btn-primary">
                دیدن جزئیات
              </Link>
            </motion.div>
          ) : (
            <motion.p key="hint" className="text-muted" exit={{ opacity: 0 }}>
              {spinning ? 'در حال انتخاب…' : 'گردونه را بچرخان تا یکی از این فیلم‌ها انتخاب شود.'}
            </motion.p>
          )}
        </AnimatePresence>
        {movies.length > SIZE && (
          <button type="button" className="btn btn-ghost" onClick={reshuffle} disabled={spinning}>
            <Shuffle size={16} aria-hidden="true" />
            فیلم‌های دیگر
          </button>
        )}
      </div>
    </div>
  )
}

export default Wheel