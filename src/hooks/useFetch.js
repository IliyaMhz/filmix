import { useEffect, useState } from 'react'

// fetcher must be stable: a module-level function or wrapped in useCallback
export function useFetch(fetcher) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    const controller = new AbortController()

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ fetcher, attempt, data })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ fetcher, attempt, error })
      })

    return () => controller.abort()
  }, [fetcher, attempt])

  const isLoading = result.fetcher !== fetcher || result.attempt !== attempt

  return {
    data: isLoading ? null : result.data,
    error: isLoading ? null : result.error,
    isLoading,
    retry: () => setAttempt((value) => value + 1),
  }
}