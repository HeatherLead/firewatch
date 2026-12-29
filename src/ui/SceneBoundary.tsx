import { Component, type ReactNode } from 'react'

interface SceneBoundaryProps {
  onError: () => void
  fallback: ReactNode
  children: ReactNode
}

/** Swaps a crashed or undownloadable 3D scene for the fallback, so the page never goes blank. */
export class SceneBoundary extends Component<SceneBoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error('3D scene failed:', error)
    this.props.onError()
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
