import { Component } from 'react'
import StateMessage from './StateMessage.jsx'

class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <StateMessage
        message="مشکلی در نمایش این صفحه پیش آمد."
        onRetry={() => window.location.reload()}
      />
    )
  }
}

export default ErrorBoundary