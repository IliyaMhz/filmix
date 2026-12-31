const rating = new Intl.NumberFormat('fa-IR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const plain = new Intl.NumberFormat('fa-IR', { useGrouping: false })

export const formatNumber = (value) => plain.format(value)

export const formatRating = (value, voteCount) =>
  voteCount ? rating.format(value) : '—'

export const formatYear = (date) =>
  date ? plain.format(Number(date.slice(0, 4))) : 'نامشخص'

const date = new Intl.DateTimeFormat('fa-IR-u-ca-gregory', {
  dateStyle: 'long',
  timeZone: 'UTC',
})
const money = new Intl.NumberFormat('fa-IR', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const regions = new Intl.DisplayNames(['fa'], { type: 'region' })

export const formatDate = (value) =>
  value ? date.format(new Date(value)) : 'نامشخص'

export const formatMoney = (value) => (value ? money.format(value) : 'نامشخص')

export const formatRuntime = (minutes) => {
  if (!minutes) return 'نامشخص'
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [
    hours && `${formatNumber(hours)} ساعت`,
    rest && `${formatNumber(rest)} دقیقه`,
  ]
    .filter(Boolean)
    .join(' و ')
}

export const formatCountry = (country) => {
  try {
    return regions.of(country.iso_3166_1)
  } catch {
    return country.name
  }
}