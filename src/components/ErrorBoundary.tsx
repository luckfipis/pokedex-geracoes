import { Component, type ReactNode } from 'react'
import { LoadError } from './LoadError'

/** Se o código de uma página não baixar, avisa em vez de deixar a tela branca. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <main><LoadError what="a página" onRetry={() => window.location.reload()} /></main> : this.props.children
  }
}
