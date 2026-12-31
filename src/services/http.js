const BASE_URL = 'https://api.themoviedb.org/3'
const TOKEN = import.meta.env.VITE_TMDB_ACCESS_TOKEN

const STATUS_MESSAGES = {
  401: 'توکن TMDB معتبر نیست.',
  404: 'مورد درخواستی پیدا نشد.',
  429: 'درخواست‌ها زیاد شد؛ کمی بعد دوباره امتحان کن.',
}

export async function request(path, { params = {}, signal } = {}) {
  if (!TOKEN) throw new Error('توکن TMDB در فایل .env تنظیم نشده است.')

  const url = new URL(`${BASE_URL}${path}`)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value)
    }
  })

  const timeout = AbortSignal.timeout(15000)
  let response

  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${TOKEN}`, accept: 'application/json' },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('اتصال برقرار نشد. شبکه را بررسی کن.', { cause: error })
  }

  if (!response.ok) {
    throw new Error(STATUS_MESSAGES[response.status] ?? 'دریافت داده ناموفق بود.')
  }

  return response.json()
}