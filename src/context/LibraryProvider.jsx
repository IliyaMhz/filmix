import { useContext, useEffect, useState } from 'react'
import { LibraryContext, LIST_LABELS } from './libraryContext.js'
import { ToastContext } from './toastContext.js'
import { readStorage, writeStorage } from '../utils/storage.js'

const STORAGE_KEY = 'filmix:library'

const toEntry = (movie) => ({
  id: movie.id,
  title: movie.title,
  poster_path: movie.poster_path,
  backdrop_path: movie.backdrop_path,
  release_date: movie.release_date,
  vote_average: movie.vote_average,
  vote_count: movie.vote_count,
  runtime: movie.runtime,
  genres: movie.genres ?? [],
})

function LibraryProvider({ children }) {
  const showToast = useContext(ToastContext)
  const [items, setItems] = useState(() => readStorage(STORAGE_KEY, {}))

  useEffect(() => {
    if (!writeStorage(STORAGE_KEY, items)) {
      showToast('ذخیره در مرورگر ممکن نشد.', 'error')
    }
  }, [items, showToast])

  const toggle = (movie, list) => {
    const adding = !items[movie.id]?.lists[list]

    setItems((previous) => {
      const next = { ...previous }
      const old = previous[movie.id]
      const lists = { ...old?.lists, [list]: adding }

      // a movie is either waiting to be watched or already watched
      if (adding && list === 'watched') lists.watchlist = false
      if (adding && list === 'watchlist') lists.watched = false

      if (Object.values(lists).some(Boolean)) {
        next[movie.id] = {
          ...toEntry(movie),
          addedAt: old?.addedAt ?? Date.now(),
          lists,
        }
      } else {
        delete next[movie.id]
      }
      return next
    })

    showToast(
      adding
        ? `به «${LIST_LABELS[list]}» اضافه شد.`
        : `از «${LIST_LABELS[list]}» حذف شد.`,
    )
  }

  const remove = (id) => {
    setItems((previous) => {
      const next = { ...previous }
      delete next[id]
      return next
    })
    showToast('فیلم از کتابخانه حذف شد.')
  }

  return (
    <LibraryContext.Provider value={{ items, toggle, remove }}>
      {children}
    </LibraryContext.Provider>
  )
}

export default LibraryProvider