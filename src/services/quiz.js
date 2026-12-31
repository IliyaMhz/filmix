import { request } from './http.js'
import { discoverMovies } from './tmdb.js'
import { formatNumber } from '../utils/format.js'

export const QUIZ_MODES = {
  poster: 'حدس از روی پوستر',
  overview: 'حدس از روی خلاصه',
  cast: 'حدس از روی بازیگران',
  year: 'حدس از روی سال',
}

const QUESTION_COUNT = 10

const shuffle = (list) => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const yearOf = (movie) => movie.release_date?.slice(0, 4)

async function getPool(signal) {
  const pages = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2)
  const results = await Promise.all(
    pages.map((page) =>
      discoverMovies(
        { page, sort_by: 'popularity.desc', 'vote_count.gte': 1000 },
        signal,
      ),
    ),
  )
  const unique = new Map(
    results.flatMap((r) => r.results).map((m) => [m.id, m]),
  )
  return [...unique.values()]
}

const hideTitle = (movie) =>
  [movie.title, movie.original_title].reduce(
    (text, title) => text.replaceAll(title, '•••'),
    movie.overview,
  )

async function getClue(mode, movie, signal) {
  if (mode === 'poster') return movie.poster_path
  if (mode === 'overview') return hideTitle(movie)
  if (mode === 'year') return formatNumber(Number(yearOf(movie)))

  const credits = await request(`/movie/${movie.id}/credits`, { signal })
  return credits.cast.slice(0, 4).map((person) => person.name)
}

export async function buildQuiz(mode, signal) {
  const pool = await getPool(signal)
  const usable = pool.filter(
    (m) => m.poster_path && m.release_date && (mode !== 'overview' || m.overview),
  )

  return Promise.all(
    shuffle(usable)
      .slice(0, QUESTION_COUNT)
      .map(async (movie) => {
        const others = shuffle(pool).filter(
          (m) =>
            m.id !== movie.id &&
            m.title !== movie.title &&
            (mode !== 'year' || yearOf(m) !== yearOf(movie)),
        )
        return {
          id: movie.id,
          clue: await getClue(mode, movie, signal),
          options: shuffle([movie, ...others.slice(0, 3)]).map((m) => ({
            id: m.id,
            title: m.title,
          })),
        }
      }),
  )
}