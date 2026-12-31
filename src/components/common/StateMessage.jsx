function StateMessage({ message, onRetry }) {
  return (
    <div
      className="container text-muted"
      role="status"
      style={{ textAlign: 'center', paddingBlock: 'var(--space-12)' }}
    >
      <p style={{ marginBlockEnd: 'var(--space-4)' }}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          تلاش دوباره
        </button>
      )}
    </div>
  )
}

export default StateMessage