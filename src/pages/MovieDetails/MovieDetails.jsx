import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Film, Play, Share2, Star, User } from 'lucide-react'
import LibraryActions from '../../components/movie/LibraryActions.jsx'
import MovieRow from '../../components/movie/MovieRow.jsx'
import TrailerModal from '../../components/movie/TrailerModal.jsx'
import StateMessage from '../../components/common/StateMessage.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useToast } from '../../hooks/useToast.js'
import { getMovie, imageUrl } from '../../services/tmdb.js'
import { genreName } from '../../utils/genres.js'
import {
  formatCountry,
  formatDate,
  formatMoney,
  formatNumber,
  formatRating,
  formatRuntime,
} from '../../utils/format.js'
import '../../styles/details.css'

function StaticRow({ title, movies }) {
  const fetcher = useCallback(() => Promise.resolve(movies), [movies])
  return <MovieRow title={title} fetcher={fetcher} />
}

function MovieDetails() {
  const { id } = useParams()
  const fetcher = useCallback((signal) => getMovie(id, signal), [id])
  const { data: movie, error, isLoading, retry } = useFetch(fetcher)
  const [trailerOpen, setTrailerOpen] = useState(false)
  const showToast = useToast()

  useEffect(() => {
    if (movie) document.title = `${movie.title} | فیلمیکس`
  }, [movie])

  if (isLoading) {
    return (
      <div className="container" aria-busy="true">
        <div className="skeleton" style={{ height: '28rem' }} />
      </div>
    )
  }
  if (error) return <StateMessage message={error.message} onRetry={retry} />

  const videos = movie.videos.results.filter((v) => v.site === 'YouTube')
  const trailer =
    videos.find((v) => v.type === 'Trailer' && v.official) ??
    videos.find((v) => v.type === 'Trailer') ??
    videos.find((v) => v.type === 'Teaser')

  const directors = movie.credits.crew.filter((p) => p.job === 'Director')
  const cast = movie.credits.cast.slice(0, 12)
  const stills = movie.images.backdrops.slice(0, 8)

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: movie.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        showToast('لینک فیلم کپی شد.')
      }
    } catch (shareError) {
      if (shareError.name !== 'AbortError') {
        showToast('اشتراک‌گذاری ممکن نشد.', 'error')
      }
    }
  }

  const facts = [
    ['کارگردان', directors.map((p) => p.name).join('، ')],
    ['تاریخ اکران', formatDate(movie.release_date)],
    ['مدت', formatRuntime(movie.runtime)],
    ['کشور', movie.production_countries.map(formatCountry).join('، ')],
    ['کمپانی', movie.production_companies.map((c) => c.name).join('، ')],
    ['بودجه', formatMoney(movie.budget)],
    ['فروش', formatMoney(movie.revenue)],
  ]

  return (
    <article className="details">
      <div className="details-hero">
        {movie.backdrop_path && (
          <img
            className="details-backdrop"
            src={imageUrl(movie.backdrop_path, 'w1280')}
            alt=""
          />
        )}
        <div className="container details-main">
          <div className="details-poster">
            {movie.poster_path ? (
              <img src={imageUrl(movie.poster_path, 'w500')} alt={movie.title} />
            ) : (
              <Film size={48} aria-hidden="true" />
            )}
          </div>
          <div className="details-info">
            <h1>
              <bdi>{movie.title}</bdi>
            </h1>
            {movie.original_title !== movie.title && (
              <p className="text-muted">
                <bdi>{movie.original_title}</bdi>
              </p>
            )}
            <div className="details-meta">
              <span className="details-rating">
                <Star size={16} fill="currentColor" aria-label="امتیاز" />
                {formatRating(movie.vote_average, movie.vote_count)}
              </span>
              <span className="text-muted">
                {formatNumber(movie.vote_count)} رأی
              </span>
              {movie.genres.map((genre) => (
                <span key={genre.id} className="chip">
                  {genreName(genre)}
                </span>
              ))}
            </div>
            <p dir="auto">{movie.overview || 'خلاصه‌ای ثبت نشده است.'}</p>
            <div className="details-actions">
              {trailer && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setTrailerOpen(true)}
                >
                  <Play size={18} aria-hidden="true" />
                  تماشای تریلر
                </button>
              )}
              <LibraryActions movie={movie} />
              <button type="button" className="btn btn-ghost" onClick={share}>
                <Share2 size={18} aria-hidden="true" />
                اشتراک‌گذاری
              </button>
            </div>
          </div>
        </div>
      </div>

      <dl className="container facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd dir="auto">{value || 'نامشخص'}</dd>
          </div>
        ))}
      </dl>

      {cast.length > 0 && (
        <section className="container details-section">
          <h2>بازیگران</h2>
          <ul className="scroller cast">
            {cast.map((person) => (
              <li key={person.credit_id}>
                <div className="cast-photo">
                  {person.profile_path ? (
                    <img
                      src={imageUrl(person.profile_path, 'w185')}
                      alt=""
                      loading="lazy"
                    />
                  ) : (
                    <User size={32} aria-hidden="true" />
                  )}
                </div>
                <p>
                  <bdi>{person.name}</bdi>
                </p>
                <p className="text-muted">
                  <bdi>{person.character}</bdi>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {stills.length > 0 && (
        <section className="container details-section">
          <h2>تصاویر</h2>
          <ul className="scroller stills">
            {stills.map((image, index) => (
              <li key={image.file_path}>
                <a
                  href={imageUrl(image.file_path, 'original')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={imageUrl(image.file_path, 'w780')}
                    alt={`تصویر ${formatNumber(index + 1)} از فیلم`}
                    loading="lazy"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {movie.similar.results.length > 0 && (
        <StaticRow title="فیلم‌های مشابه" movies={movie.similar.results} />
      )}
      {movie.recommendations.results.length > 0 && (
        <StaticRow title="پیشنهاد برای تو" movies={movie.recommendations.results} />
      )}

      {trailerOpen && (
        <TrailerModal
          videoKey={trailer.key}
          title={movie.title}
          onClose={() => setTrailerOpen(false)}
        />
      )}
    </article>
  )
}

export default MovieDetails