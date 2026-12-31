import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <section className="container" style={{ textAlign: 'center' }}>
      <p style={{ fontSize: 'var(--text-hero)', color: 'var(--color-accent)' }}>
        ۴۰۴
      </p>
      <h1 style={{ fontSize: 'var(--text-xl)' }}>این سکانس پیدا نشد</h1>
      <p className="text-muted" style={{ marginBlockEnd: 'var(--space-6)' }}>
        نشانی اشتباه است یا صفحه جابه‌جا شده.
      </p>
      <Link to="/" className="btn btn-primary">
        برگشت به خانه
      </Link>
    </section>
  )
}

export default NotFound