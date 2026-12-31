import { useCallback } from 'react'
import MovieRow from './MovieRow.jsx'
import { useLibrary } from '../../hooks/useLibrary.js'
import { getRecommendations } from '../../services/tmdb.js'

function Row({ seed, savedKey }) {
  const fetcher = useCallback(
    (signal) => {
      const saved = new Set(savedKey.split(','))
      return getRecommendations(seed.id, signal).then((movies) =>
        movies.filter((m) => !saved.has(String(m.id))),
      )
    },
    [seed.id, savedKey],
  )

  return <MovieRow title={`پیشنهاد برای تو، شبیه «${seed.title}»`} fetcher={fetcher} />
}

function RecommendedRow() {
  const { items } = useLibrary()

  // favorites say the most about taste, then watched, then the rest
  const weight = (m) => (m.lists.favorite ? 2 : m.lists.watched ? 1 : 0)
  const [seed] = Object.values(items).sort(
    (a, b) => weight(b) - weight(a) || b.addedAt - a.addedAt,
  )

  if (!seed) return null
  return <Row seed={seed} savedKey={Object.keys(items).join(',')} />
}

export default RecommendedRow