import { genreName } from './genres.js'
import { formatNumber } from './format.js'

const countBy = (values) =>
  values.reduce((map, v) => map.set(v, (map.get(v) ?? 0) + 1), new Map())

export const genreStats = (ids) =>
  [...countBy(ids)]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id, value]) => ({ name: genreName({ id }), value }))

export const yearStats = (movies) =>
  [...countBy(movies.map((m) => m.release_date?.slice(0, 4)).filter(Boolean))]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .sort((a, b) => a[0] - b[0])
    .map(([year, value]) => ({ name: formatNumber(Number(year)), value }))

export const ratingStats = (movies) => {
  const rated = movies.filter((m) => m.vote_count > 0)
  return [
    [0, 5, 'زیر ۵'],
    [5, 6, '۵ تا ۶'],
    [6, 7, '۶ تا ۷'],
    [7, 8, '۷ تا ۸'],
    [8, 11, '۸ به بالا'],
  ].map(([min, max, name]) => ({
    name,
    value: rated.filter((m) => m.vote_average >= min && m.vote_average < max).length,
  }))
}