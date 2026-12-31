import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Clapperboard, Trash2 } from 'lucide-react'
import Select from '../../components/common/Select.jsx'
import MovieCard from '../../components/movie/MovieCard.jsx'
import LibraryActions from '../../components/movie/LibraryActions.jsx'
import { useLibrary } from '../../hooks/useLibrary.js'
import { LIST_LABELS } from '../../context/libraryContext.js'
import { formatNumber } from '../../utils/format.js'
import '../../styles/library.css'
import '../../styles/details.css'

const TABS = { all: 'همه', ...LIST_LABELS }

const SORTS = {
  added: ['جدیدترین افزوده', (a, b) => b.addedAt - a.addedAt],
  rating: ['امتیاز', (a, b) => b.vote_average - a.vote_average],
  release: [
    'سال ساخت',
    (a, b) => (b.release_date || '').localeCompare(a.release_date || ''),
  ],
  title: ['نام', (a, b) => a.title.localeCompare(b.title, 'fa')],
}

function Watchlist() {
  const { items, remove } = useLibrary()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('added')

  const all = Object.values(items)
  const inTab = (movie, key) => key === 'all' || movie.lists[key]
  const term = query.trim().toLowerCase()
  const visible = all
    .filter((m) => inTab(m, tab) && m.title.toLowerCase().includes(term))
    .sort(SORTS[sort][1])

  return (
    <section className="container">
      <h1 className="library-title">کتابخانه‌ی من</h1>

      <div className="library-tabs" role="group" aria-label="دسته‌بندی">
        {Object.entries(TABS).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className="btn btn-ghost toggle-btn"
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            {label}
            <span>{formatNumber(all.filter((m) => inTab(m, key)).length)}</span>
          </button>
        ))}
      </div>

      <div className="library-tools">
        <input
          type="search"
          className="field"
          placeholder="جست‌وجو در کتابخانه"
          aria-label="جست‌وجو در کتابخانه"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select
          label="مرتب‌سازی"
          hideLabel
          value={sort}
          options={Object.entries(SORTS).map(([key, [label]]) => [key, label])}
          onChange={setSort}
        />
      </div>

      {visible.length === 0 ? (
        <div className="library-empty">
          <Clapperboard size={56} aria-hidden="true" />
          <p>{term ? 'فیلمی با این نام پیدا نشد.' : 'این قفسه هنوز خالی است.'}</p>
          <Link to="/" className="btn btn-primary">
            پیدا کردن فیلم
          </Link>
        </div>
      ) : (
        <ul className="library-grid">
          <AnimatePresence mode="popLayout">
            {visible.map((movie) => (
              <motion.li
                key={movie.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <MovieCard movie={movie} />
                <div className="library-actions">
                  <LibraryActions movie={movie} compact />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`حذف ${movie.title}`}
                    onClick={() => remove(movie.id)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}

export default Watchlist