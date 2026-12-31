import { useCallback, useState } from 'react'
import Wheel from '../../components/discover/Wheel.jsx'
import MovieCard from '../../components/movie/MovieCard.jsx'
import Select from '../../components/common/Select.jsx'
import Pagination from '../../components/common/Pagination.jsx'
import StateMessage from '../../components/common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { discoverMovies, getGenres } from '../../services/tmdb.js'
import { SCORES, SORTS, YEAR_OPTIONS } from '../../utils/filters.js'
import { formatNumber } from '../../utils/format.js'
import '../../styles/details.css'
import '../../styles/library.css'
import '../../styles/search.css'
import '../../styles/discover.css'

const POPULARITY = [
  ['', 'همه'],
  ['500', 'شناخته‌شده'],
  ['2000', 'پرطرفدار'],
  ['8000', 'بلاک‌باستر'],
]
const INITIAL = { genres: [], from: '', to: '', min: '', votes: '', sort: 'popularity.desc', page: 1 }

function Discover() {
  const [filters, setFilters] = useState(INITIAL)
  const { genres, from, to, min, votes, sort, page } = filters
  const { data: genreList } = useFetch(getGenres)

  const set = (changes) => setFilters((f) => ({ ...f, page: 1, ...changes }))

  const fetcher = useCallback(
    (signal) => {
      const floor = sort === 'vote_average.desc' ? 200 : min ? 50 : 0
      const today = new Date().toISOString().slice(0, 10)
      const end = to ? `${to}-12-31` : ''

      return discoverMovies(
        {
          page,
          sort_by: sort,
          with_genres: genres.join('|'),
          'primary_release_date.gte': from ? `${from}-01-01` : '',
          'primary_release_date.lte':
            sort === 'primary_release_date.desc' && (!end || end > today) ? today : end,
          'vote_average.gte': min,
          'vote_count.gte': Math.max(floor, Number(votes)) || '',
        },
        signal,
      )
    },
    [genres, from, to, min, votes, sort, page],
  )

  const { data, error, isLoading, retry } = useFetch(fetcher)

  const toggleGenre = (id) =>
    set({ genres: genres.includes(id) ? genres.filter((g) => g !== id) : [...genres, id] })

  return (
    <section className="container">
      <h1 className="library-title">کشف فیلم</h1>

      <div className="genre-chips" role="group" aria-label="ژانر">
        {genreList?.map((genre) => (
          <button
            key={genre.id}
            type="button"
            className="btn btn-ghost toggle-btn"
            aria-pressed={genres.includes(genre.id)}
            onClick={() => toggleGenre(genre.id)}
          >
            {genre.name}
          </button>
        ))}
      </div>

      <div className="filters">
        <Select
          label="از سال"
          value={from}
          options={[['', 'همه'], ...YEAR_OPTIONS.filter(([y]) => !to || y <= to)]}
          onChange={(v) => set({ from: v })}
        />
        <Select
          label="تا سال"
          value={to}
          options={[['', 'همه'], ...YEAR_OPTIONS.filter(([y]) => !from || y >= from)]}
          onChange={(v) => set({ to: v })}
        />
        <Select
          label="حداقل امتیاز"
          value={min}
          options={[['', 'همه'], ...SCORES.map((s) => [s, formatNumber(s)])]}
          onChange={(v) => set({ min: v })}
        />
        <Select label="میزان شهرت" value={votes} options={POPULARITY} onChange={(v) => set({ votes: v })} />
        <Select label="مرتب‌سازی" value={sort} options={Object.entries(SORTS)} onChange={(v) => set({ sort: v })} />
      </div>

      <div className="search-summary">
        <button type="button" className="btn btn-ghost" onClick={() => setFilters(INITIAL)}>
          حذف فیلترها
        </button>
      </div>

      {error && <StateMessage message={error.message} onRetry={retry} />}
      {data?.results.length === 0 && <StateMessage message="با این سلیقه فیلمی پیدا نشد." />}
      {isLoading && <div className="skeleton wheel-skeleton" aria-hidden="true" />}
      {data?.results.length > 1 && <Wheel key={data.results[0].id} movies={data.results} />}

      <ul className="library-grid">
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
          onChange={(value) => setFilters((f) => ({ ...f, page: value }))}
        />
      )}
    </section>
  )
}

export default Discover