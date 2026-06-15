'use client'

import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  section?: string
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error(`ErrorBoundary caught in ${this.props.section}:`, error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 rounded-lg border border-status-error bg-status-error-bg">
          <p className="font-sans text-sm text-status-error font-medium">
            Something went wrong in this section.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 font-sans text-sm text-text-secondary underline"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
