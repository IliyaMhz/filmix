import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import MoviePicker from '../../components/compare/MoviePicker.jsx'
import CompareCharts from '../../components/compare/CompareCharts.jsx'
import StateMessage from '../../components/common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { getMovieSummary, imageUrl } from '../../services/tmdb.js'
import { genreName } from '../../utils/genres.js'
import {
  formatMoney,
  formatNumber,
  formatRating,
  formatRuntime,
  formatYear,
} from '../../utils/format.js'
import '../../styles/library.css'
import '../../styles/compare.css'

const languages = new Intl.DisplayNames(['fa'], { type: 'language' })

// [label, display, comparable value (optional)]
const FIELDS = [
  ['امتیاز', (m) => formatRating(m.vote_average, m.vote_count), (m) => m.vote_count && m.vote_average],
  ['سال ساخت', (m) => formatYear(m.release_date)],
  ['مدت', (m) => formatRuntime(m.runtime)],
  ['محبوبیت', (m) => formatNumber(Math.round(m.popularity)), (m) => m.popularity],
  ['تعداد رأی', (m) => formatNumber(m.vote_count), (m) => m.vote_count],
  ['ژانر', (m) => m.genres.map(genreName).join('، ') || 'نامشخص'],
  ['زبان اصلی', (m) => languages.of(m.original_language)],
  ['بودجه', (m) => formatMoney(m.budget)],
  ['فروش', (m) => formatMoney(m.revenue), (m) => m.revenue],
]

function useMovie(id) {
  const fetcher = useCallback(
    (signal) => (id ? getMovieSummary(id, signal) : Promise.resolve(null)),
    [id],
  )
  return useFetch(fetcher)
}

function Slot({ id, state, label, otherId, onPick }) {
  const { data: movie, error, isLoading, retry } = state

  if (!id) return <MoviePicker label={label} excludeId={otherId} onPick={onPick} />
  if (isLoading) return <div className="skeleton compare-poster" />
  if (error) {
    return (
      <div>
        <StateMessage message={error.message} onRetry={retry} />
        <button type="button" className="btn btn-ghost" onClick={() => onPick('')}>
          انتخاب فیلم دیگر
        </button>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <Link to={`/movie/${movie.id}`}>
        {movie.poster_path && (
          <img className="compare-poster" src={imageUrl(movie.poster_path)} alt="" />
        )}
        <h2>
          <bdi>{movie.title}</bdi>
        </h2>
      </Link>
      <button type="button" className="btn btn-ghost" onClick={() => onPick('')}>
        <X size={16} aria-hidden="true" />
        تغییر فیلم
      </button>
    </motion.div>
  )
}

function Compare() {
  const [params, setParams] = useSearchParams()
  const ids = [params.get('a') ?? '', params.get('b') ?? '']
  const first = useMovie(ids[0])
  const second = useMovie(ids[1])
  const states = [first, second]
  const movies = states.map((s) => s.data)
  const ready = movies.every(Boolean)

  const pick = (key, id) => {
    const next = new URLSearchParams(params)
    if (id) next.set(key, id)
    else next.delete(key)
    setParams(next)
  }

  return (
    <section className="container">
      <h1 className="library-title">مقایسه‌ی فیلم‌ها</h1>

      <div className="compare-slots">
        {['a', 'b'].map((key, i) => (
          <Slot
            key={key}
            id={ids[i]}
            state={states[i]}
            otherId={ids[1 - i]}
            label={i === 0 ? 'فیلم اول را جست‌وجو کن' : 'فیلم دوم را جست‌وجو کن'}
            onPick={(id) => pick(key, id)}
          />
        ))}
      </div>

      {!ready && <p className="compare-hint text-muted">دو فیلم انتخاب کن تا کنار هم ببینی.</p>}

      {ready && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">ویژگی</th>
                {movies.map((m) => (
                  <th key={m.id} scope="col">
                    <bdi>{m.title}</bdi>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FIELDS.map(([label, show, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {movies.map((movie, i) => {
                    const mine = value?.(movie)
                    const other = value?.(movies[1 - i])
                    const best = mine && other && mine > other
                    return (
                      <td key={movie.id} className={best ? 'is-best' : ''}>
                        {show(movie)}
                        {best && <span aria-label="بیشتر"> ▲</span>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <CompareCharts movies={movies} />
        </motion.div>
      )}
    </section>
  )
}

export default Compare