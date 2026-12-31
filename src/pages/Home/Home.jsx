import Hero from '../../components/movie/Hero.jsx'
import MovieRow from '../../components/movie/MovieRow.jsx'
import RecommendedRow from '../../components/movie/RecommendedRow.jsx'
import {
  getNowPlaying,
  getPopular,
  getTopRated,
  getTrending,
  getUpcoming,
} from '../../services/tmdb.js'

function Home() {
  return (
    <div style={{ marginBlockStart: 'calc(-1 * var(--space-12))' }}>
      <Hero />
      <MovieRow title="داغ‌های این هفته" fetcher={getTrending} ranked />
      <RecommendedRow />
      <MovieRow title="محبوب‌ها" fetcher={getPopular} />
      <MovieRow title="روی پرده" fetcher={getNowPlaying} variant="wide" />
      <MovieRow title="برترین امتیازها" fetcher={getTopRated} />
      <MovieRow title="به‌زودی" fetcher={getUpcoming} variant="wide" />
    </div>
  )
}

export default Home