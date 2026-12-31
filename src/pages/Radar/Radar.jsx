import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { animate, useReducedMotion } from 'motion/react'
import StatChart from '../../components/charts/StatChart.jsx'
import MovieRow from '../../components/movie/MovieRow.jsx'
import StateMessage from '../../components/common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useLibrary } from '../../hooks/useLibrary.js'
import { discoverMovies, getTopRated, getTrending } from '../../services/tmdb.js'
import { genreStats, ratingStats, yearStats } from '../../utils/stats.js'
import { formatNumber, formatRuntime } from '../../utils/format.js'
import '../../styles/library.css'
import '../../styles/compare.css'
import '../../styles/radar.css'

const getSample = (signal) =>
  Promise.all(
    [1, 2, 3].map((page) =>
      discoverMovies({ page, sort_by: 'popularity.desc' }, signal),
    ),
  ).then((pages) => pages.flatMap((p) => p.results))

function Counter({ value }) {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduceMotion ? 0 : 0.9,
      onUpdate: (v) => {
        ref.current.textContent = formatNumber(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [value, reduceMotion])

  return <strong ref={ref}>{formatNumber(value)}</strong>
}

function Radar() {
  const { items } = useLibrary()
  const { data: sample, error, isLoading, retry } = useFetch(getSample)

  const saved = Object.values(items)
  const watched = saved.filter((m) => m.lists.watched)
  const minutes = watched.reduce((sum, m) => sum + (m.runtime || 0), 0)
  const myGenres = genreStats(saved.flatMap((m) => m.genres.map((g) => g.id)))

  const counters = [
    ['در صف تماشا', saved.filter((m) => m.lists.watchlist).length],
    ['علاقه‌مندی‌ها', saved.filter((m) => m.lists.favorite).length],
    ['دیده‌شده', watched.length],
  ]

  return (
    <>
      <section className="container">
        <h1 className="library-title">رادار فیلم</h1>

        <h2>آمار کتابخانه‌ی تو</h2>
        <p className="text-muted">محاسبه‌شده از فیلم‌های ذخیره‌شده در همین مرورگر</p>

        {saved.length === 0 ? (
          <div className="library-empty">
            <p>هنوز فیلمی ذخیره نکرده‌ای.</p>
            <Link to="/discover" className="btn btn-primary">
              کشف فیلم
            </Link>
          </div>
        ) : (
          <>
            <div className="stat-grid">
              {counters.map(([label, value]) => (
                <div key={label} className="stat">
                  <Counter value={value} />
                  <span>{label}</span>
                </div>
              ))}
              <div className="stat">
                <strong>{minutes ? formatRuntime(minutes) : '—'}</strong>
                <span>زمان تماشا</span>
              </div>
            </div>
            {myGenres.length > 0 && (
              <StatChart title="ژانرهای محبوب تو" data={myGenres} horizontal />
            )}
          </>
        )}

        <h2 className="radar-heading">آمار TMDB</h2>
        <p className="text-muted">بر اساس نمونه‌ی ۶۰ فیلم محبوب فعلی</p>

        {isLoading && <div className="skeleton" style={{ height: '20rem' }} />}
        {error && <StateMessage message={error.message} onRetry={retry} />}
        {sample && (
          <div className="chart-grid">
            <StatChart
              title="توزیع ژانرها"
              data={genreStats(sample.flatMap((m) => m.genre_ids))}
              horizontal
            />
            <StatChart title="سال‌های پرتکرار" data={yearStats(sample)} />
            <StatChart title="توزیع امتیازها" data={ratingStats(sample)} />
          </div>
        )}
      </section>

      <MovieRow title="ترندهای هفته" fetcher={getTrending} ranked />
      <MovieRow title="بالاترین امتیازهای TMDB" fetcher={getTopRated} />
    </>
  )
}

export default Radar