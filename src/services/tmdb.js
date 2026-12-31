import { request } from './http.js'
import { genreName } from '../utils/genres.js'

const IMAGE_BASE = 'https://image.tmdb.org/t/p'
const LANGUAGE = 'fa-IR'

export const imageUrl = (path, size = 'w342') =>
  path ? `${IMAGE_BASE}/${size}${path}` : null

const list = (path) => (signal) =>
  request(path, { signal, params: { language: LANGUAGE } }).then(
    (data) => data.results,
  )

export const getTrending = list('/trending/movie/week')
export const getPopular = list('/movie/popular')
export const getTopRated = list('/movie/top_rated')
export const getNowPlaying = list('/movie/now_playing')
export const getUpcoming = list('/movie/upcoming')

export async function getFeatured(signal) {
  const [local, english, genreData] = await Promise.all([
    getTrending(signal),
    request('/trending/movie/week', {
      signal,
      params: { language: 'en-US' },
    }),
    request('/genre/movie/list', { signal, params: { language: LANGUAGE } }),
  ])

  const overviews = new Map(english.results.map((m) => [m.id, m.overview]))
  const genres = new Map(genreData.genres.map((g) => [g.id, genreName(g)]))

  return local
    .filter((movie) => movie.backdrop_path)
    .slice(0, 5)
    .map((movie) => ({
      ...movie,
      overview: movie.overview || overviews.get(movie.id) || '',
      genreNames: movie.genre_ids
        .map((id) => genres.get(id))
        .filter(Boolean)
        .slice(0, 3),
    }))
}

export async function getMovie(id, signal) {
  const movie = await request(`/movie/${id}`, {
    signal,
    params: {
      language: LANGUAGE,
      append_to_response: 'credits,videos,images,similar,recommendations',
      include_image_language: 'en,null',
      include_video_language: 'fa,en,null',
    },
  })

  if (movie.overview) return movie

  const english = await request(`/movie/${id}`, {
    signal,
    params: { language: 'en-US' },
  })
  return { ...movie, overview: english.overview }
}

export const searchMovies = ({ query, year, page = 1 }, signal) =>
  request('/search/movie', {
    signal,
    params: {
      query,
      page,
      primary_release_year: year,
      include_adult: false,
      language: LANGUAGE,
    },
  })

export const discoverMovies = (filters, signal) =>
  request('/discover/movie', {
    signal,
    params: { include_adult: false, language: LANGUAGE, ...filters },
  })

export const getGenres = (signal) =>
  request('/genre/movie/list', {
    signal,
    params: { language: LANGUAGE },
  }).then((data) =>
    data.genres.map((g) => ({ id: g.id, name: genreName(g) })),
  )

export const getMovieSummary = (id, signal) =>
  request(`/movie/${id}`, { signal, params: { language: LANGUAGE } })

export const getRecommendations = (id, signal) =>
  request(`/movie/${id}/recommendations`, {
    signal,
    params: { language: LANGUAGE },
  }).then((data) => data.results)