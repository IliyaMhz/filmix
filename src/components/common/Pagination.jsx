import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatNumber } from '../../utils/format.js'

function Pagination({ page, total, onChange }) {
  if (total < 2) return null

  return (
    <nav className="pagination" aria-label="صفحه‌بندی">
      <button
        type="button"
        className="btn btn-ghost"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronRight size={18} aria-hidden="true" />
        قبلی
      </button>
      <span>
        {formatNumber(page)} از {formatNumber(total)}
      </span>
      <button
        type="button"
        className="btn btn-ghost"
        disabled={page >= total}
        onClick={() => onChange(page + 1)}
      >
        بعدی
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
    </nav>
  )
}

export default Pagination