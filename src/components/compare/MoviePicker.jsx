import { useCallback, useState } from 'react'
import { Search } from 'lucide-react'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useFetch } from '../../hooks/useFetch.js'
import { searchMovies } from '../../services/tmdb.js'
import { formatYear } from '../../utils/format.js'
import '../../styles/search.css'

function MoviePicker({ label, excludeId, onPick }) {
  const [text, setText] = useState('')
  const term = useDebounce(text.trim())

  const fetcher = useCallback(
    (signal) =>
      term.length < 2
        ? Promise.resolve(null)
        : searchMovies({ query: term }, signal).then((d) => d.results),
    [term],
  )
  const { data, error } = useFetch(fetcher)
  const results = data?.filter((m) => String(m.id) !== excludeId).slice(0, 6)

  return (
    <div className="search-box">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <Search size={18} aria-hidden="true" />
        <input
          value={text}
          placeholder={label}
          aria-label={label}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setText('')}
        />
      </form>

      {text.trim().length >= 2 && (
        <div className="search-panel">
          {error && <p className="search-status">{error.message}</p>}
          {!results && !error && <p className="search-status">در حال جست‌وجو…</p>}
          {results?.length === 0 && <p className="search-status">فیلمی پیدا نشد.</p>}
          {results?.map((movie) => (
            <button
              key={movie.id}
              type="button"
              className="suggestion"
              onClick={() => {
                onPick(movie.id)
                setText('')
              }}
            >
              <span>
                <bdi>{movie.title}</bdi>
                <small className="text-muted">{formatYear(movie.release_date)}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default MoviePicker