import { Link } from 'react-router-dom'
import { Film, Star } from 'lucide-react'
import { imageUrl } from '../../services/tmdb.js'
import { formatNumber, formatRating, formatYear } from '../../utils/format.js'
import '../../styles/movie.css'

const IMAGE_SETTINGS = {
  poster: {
    widths: [185, 342, 500],
    sizes: '(min-width: 64rem) 200px, (min-width: 40rem) 23vw, 42vw',
  },
  wide: {
    widths: [300, 780],
    sizes: '(min-width: 64rem) 420px, (min-width: 40rem) 45vw, 80vw',
  },
}

function MovieCard({ movie, variant = 'poster', rank }) {
  const path =
    variant === 'wide'
      ? movie.backdrop_path || movie.poster_path
      : movie.poster_path
  const { widths, sizes } = IMAGE_SETTINGS[variant]

  return (
    <Link to={`/movie/${movie.id}`} className={`movie-card is-${variant}`}>
      <div className="movie-art">
        {path ? (
          <img
            src={imageUrl(path, `w${widths.at(-1)}`)}
            srcSet={widths.map((w) => `${imageUrl(path, `w${w}`)} ${w}w`).join(', ')}
            sizes={sizes}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : (
          <Film size={40} aria-hidden="true" />
        )}
        <span className="movie-rating">
          <Star size={13} fill="currentColor" aria-label="امتیاز" />
          {formatRating(movie.vote_average, movie.vote_count)}
        </span>
        {rank && <span className="movie-rank">{formatNumber(rank)}</span>}
      </div>
      <h3 className="movie-title">
        <bdi>{movie.title}</bdi>
      </h3>
      <p className="movie-year text-muted">{formatYear(movie.release_date)}</p>
    </Link>
  )
}

export default MovieCard