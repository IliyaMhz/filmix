import { formatNumber } from './format.js'

const CURRENT_YEAR = new Date().getFullYear()

export const YEAR_OPTIONS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) => [
  CURRENT_YEAR - i,
  formatNumber(CURRENT_YEAR - i),
])

export const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export const SORTS = {
  'popularity.desc': 'محبوب‌ترین',
  'vote_average.desc': 'بالاترین امتیاز',
  'primary_release_date.desc': 'جدیدترین',
  'vote_count.desc': 'بیشترین رأی',
}