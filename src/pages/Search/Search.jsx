import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import SearchBox from '../../components/search/SearchBox.jsx'
import MovieCard from '../../components/movie/MovieCard.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import StateMessage from '../../components/common/StateMessage.jsx'
import Select from '../../components/common/Select.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { discoverMovies, getGenres, searchMovies } from '../../services/tmdb.js'
import { formatNumber } from '../../utils/format.js'
import { SCORES, SORTS, YEAR_OPTIONS } from '../../utils/filters.js'
import '../../styles/library.css'
import '../../styles/search.css'

const LANGUAGES = {
  en: 'انگلیسی',
  fa: 'فارسی',
  fr: 'فرانسوی',
  es: 'اسپانیایی',
  de: 'آلمانی',
  it: 'ایتالیایی',
  ko: 'کره‌ای',
  ja: 'ژاپنی',
  zh: 'چینی',
  hi: 'هندی',
  tr: 'ترکی',
}

function Filter({ options, empty = 'همه', ...props }) {
  const items = empty ? [['', empty], ...options] : options
  return <Select options={items} {...props} />
}

function Search() {
  const [params, setParams] = useSearchParams()
  const get = (key) => params.get(key) ?? ''

  const query = get('q')
  const genre = get('genre')
  const year = get('year')
  const min = get('min')
  const max = get('max')
  const language = get('lang')
  const sort = get('sort') || 'popularity.desc'
  const page = Number(get('page')) || 1

  const update = (changes) => {
    const next = new URLSearchParams(params)
    next.delete('page')
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    setParams(next)
  }

  const fetcher = useCallback(
    (signal) => {
      if (query) return searchMovies({ query, year, page }, signal)

      const byRating = sort === 'vote_average.desc'
      return discoverMovies(
        {
          page,
          sort_by: sort,
          with_genres: genre,
          primary_release_year: year,
          with_original_language: language,
          'vote_average.gte': min,
          'vote_average.lte': max,
          'vote_count.gte': byRating ? 200 : min || max ? 50 : '',
          'primary_release_date.lte':
            sort === 'primary_release_date.desc'
              ? new Date().toISOString().slice(0, 10)
              : '',
        },
        signal,
      )
    },
    [query, genre, year, min, max, language, sort, page],
  )

  const { data, error, isLoading, retry } = useFetch(fetcher)
  const { data: genres } = useFetch(getGenres)
  const textMode = Boolean(query)

  return (
    <section className="container">
      <h1 className="library-title">جست‌وجوی فیلم</h1>
      <SearchBox key={query} initialValue={query} onSearch={(q) => update({ q })} />

      <div className="filters">
        <Filter
          label="ژانر"
          value={genre}
          disabled={textMode}
          options={(genres ?? []).map((g) => [g.id, g.name])}
          onChange={(v) => update({ genre: v })}
        />
        <Filter
          label="سال"
          value={year}
          options={YEAR_OPTIONS.map((y) => [y, formatNumber(y)])}
          onChange={(v) => update({ year: v })}
        />
        <Filter
          label="حداقل امتیاز"
          value={min}
          disabled={textMode}
          options={SCORES.filter((s) => !max || s <= max).map((s) => [s, formatNumber(s)])}
          onChange={(v) => update({ min: v })}
        />
        <Filter
          label="حداکثر امتیاز"
          value={max}
          disabled={textMode}
          options={SCORES.filter((s) => !min || s >= min).map((s) => [s, formatNumber(s)])}
          onChange={(v) => update({ max: v })}
        />
        <Filter
          label="زبان اصلی"
          value={language}
          disabled={textMode}
          options={Object.entries(LANGUAGES)}
          onChange={(v) => update({ lang: v })}
        />
        <Filter
          label="مرتب‌سازی"
          value={sort}
          disabled={textMode}
          empty=""
          options={Object.entries(SORTS)}
          onChange={(v) => update({ sort: v })}
        />
      </div>

      <div className="search-summary text-muted" role="status">
        <span>
          {data ? `${formatNumber(data.total_results)} نتیجه` : ''}
          {textMode && ' · در جست‌وجوی متنی فقط فیلتر سال فعال است'}
        </span>
        {params.size > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setParams({})}>
            حذف همه
          </button>
        )}
      </div>

      {error && <StateMessage message={error.message} onRetry={retry} />}
      {data?.results.length === 0 && (
        <StateMessage message="نتیجه‌ای پیدا نشد. فیلترها یا عبارت را تغییر بده." />
      )}

      <ul className="library-grid" aria-busy={isLoading}>
        {isLoading &&
          Array.from({ length: 12 }, (_, i) => (
            <li key={i} className="skeleton result-skeleton" />
          ))}
        {data?.results.map((movie) => (
          <li key={movie.id}>
            <MovieCard movie={movie} />
          </li>
        ))}
      </ul>

      {data && (
        <Pagination
          page={page}
          total={Math.min(data.total_pages, 500)}
          onChange={(value) => {
            update({ page: String(value) })
            window.scrollTo(0, 0)
          }}
        />
      )}
    </section>
  )
}

export default Search