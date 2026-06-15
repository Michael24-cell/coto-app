'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Pencil, X } from 'lucide-react'

interface Props {
  clientId: string
}

// Stable no-op subscribe — required by useSyncExternalStore API contract.
// The banner doesn't need cross-tab sync, so subscribe does nothing.
const emptySubscribe = () => () => {}

// useSyncExternalStore for localStorage — handles SSR/hydration safely.
// Server snapshot returns false (banner visible); client reads localStorage.
// If they differ React re-renders client-side without a hydration error.
function useDismissed(key: string) {
  return useSyncExternalStore(
    emptySubscribe,
    () => localStorage.getItem(key) === 'true',
    () => false
  )
}

export function CompletenessBanner({ clientId }: Props) {
  const key = `dismissed-completeness-banner-${clientId}`
  const storedDismissed = useDismissed(key)
  const [clicked, setClicked] = useState(false)

  function dismiss() {
    localStorage.setItem(key, 'true')
    setClicked(true)
  }

  if (clicked || storedDismissed) return null

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border-subtle bg-bg-secondary px-5 py-3">
      <div className="flex items-center gap-3">
        <Pencil size={14} className="text-text-tertiary shrink-0" aria-hidden="true" />
        <p className="font-sans text-sm text-text-secondary">
          Add more details to improve AI workout suggestions
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href={`/clients/${clientId}/edit`}
          className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors underline underline-offset-2 whitespace-nowrap"
        >
          Complete profile →
        </Link>
        <button
          onClick={dismiss}
          aria-label="Dismiss banner"
          className="min-h-touch flex items-center px-3 text-text-tertiary hover:text-text-secondary transition-colors"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
