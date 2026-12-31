import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { History, LoaderCircle, Search, X } from 'lucide-react'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useFetch } from '../../hooks/useFetch.js'
import { useSearchHistory } from '../../hooks/useSearchHistory.js'
import { imageUrl, searchMovies } from '../../services/tmdb.js'
import { formatYear } from '../../utils/format.js'

function SearchBox({ initialValue, onSearch }) {
  const [text, setText] = useState(initialValue)
  const [open, setOpen] = useState(false)
  const { history, add, clear } = useSearchHistory()
  const term = useDebounce(text.trim())

  const fetcher = useCallback(
    (signal) =>
      term.length < 2
        ? Promise.resolve([])
        : searchMovies({ query: term }, signal).then((d) => d.results.slice(0, 6)),
    [term],
  )
  const { data: suggestions, error, isLoading } = useFetch(fetcher)

  const submit = (value) => {
    const query = value.trim()
    add(query)
    setText(query)
    setOpen(false)
    onSearch(query)
  }

  const typing = text.trim().length >= 2
  const showPanel = open && (typing || history.length > 0)

  return (
    <div
      className="search-box"
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submit(text)
        }}
      >
        <Search size={20} aria-hidden="true" />
        <input
          type="text"
          value={text}
          placeholder="نام فیلم را بنویس و Enter بزن"
          aria-label="نام فیلم"
          enterKeyHint="search"
          onChange={(e) => {
            setText(e.target.value)
            setOpen(true)
          }}
        />
        {text && (
          <button
            type="button"
            className="icon-btn"
            aria-label="پاک کردن جست‌وجو"
            onClick={() => {
              setText('')
              onSearch('')
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </form>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            className="search-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onMouseDown={(e) => e.preventDefault()}
          >
            {typing ? (
              <>
                {(isLoading || term !== text.trim()) && (
                  <p className="search-status">
                    <LoaderCircle size={16} className="spin" aria-hidden="true" />
                    در حال جست‌وجو…
                  </p>
                )}
                {error && <p className="search-status">{error.message}</p>}
                {term === text.trim() && suggestions?.length === 0 && (
                  <p className="search-status">پیشنهادی پیدا نشد.</p>
                )}
                {suggestions?.map((movie) => (
                  <Link
                    key={movie.id}
                    to={`/movie/${movie.id}`}
                    className="suggestion"
                    onClick={() => add(text.trim())}
                  >
                    {movie.poster_path ? (
                      <img src={imageUrl(movie.poster_path, 'w92')} alt="" />
                    ) : (
                      <span className="suggestion-empty" />
                    )}
                    <span>
                      <bdi>{movie.title}</bdi>
                      <small className="text-muted">
                        {formatYear(movie.release_date)}
                      </small>
                    </span>
                  </Link>
                ))}
              </>
            ) : (
              <>
                {history.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="suggestion"
                    onClick={() => submit(item)}
                  >
                    <History size={16} aria-hidden="true" />
                    <bdi>{item}</bdi>
                  </button>
                ))}
                <button type="button" className="search-clear" onClick={clear}>
                  پاک کردن تاریخچه
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SearchBox