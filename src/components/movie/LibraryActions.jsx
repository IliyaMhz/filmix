import { Bookmark, Check, Heart } from 'lucide-react'
import { useLibrary } from '../../hooks/useLibrary.js'
import { LIST_LABELS } from '../../context/libraryContext.js'

const ICONS = { watchlist: Bookmark, favorite: Heart, watched: Check }

function LibraryActions({ movie, compact = false }) {
  const { items, toggle } = useLibrary()
  const lists = items[movie.id]?.lists ?? {}

  return Object.entries(ICONS).map(([key, Icon]) => (
    <button
      key={key}
      type="button"
      className={compact ? 'icon-btn toggle-btn' : 'btn btn-ghost toggle-btn'}
      aria-pressed={Boolean(lists[key])}
      aria-label={compact ? LIST_LABELS[key] : undefined}
      title={LIST_LABELS[key]}
      onClick={() => toggle(movie, key)}
    >
      <Icon size={18} aria-hidden="true" />
      {!compact && LIST_LABELS[key]}
    </button>
  ))
}

export default LibraryActions