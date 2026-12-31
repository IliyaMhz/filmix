import { useState } from 'react'
import { readStorage, writeStorage } from '../utils/storage.js'

const KEY = 'filmix:searches'

export function useSearchHistory() {
  const [history, setHistory] = useState(() => readStorage(KEY, []))

  const save = (next) => {
    setHistory(next)
    writeStorage(KEY, next)
  }

  return {
    history,
    add: (term) =>
      term && save([term, ...history.filter((t) => t !== term)].slice(0, 8)),
    clear: () => save([]),
  }
}