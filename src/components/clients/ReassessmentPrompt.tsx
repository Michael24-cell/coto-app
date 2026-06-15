'use client'

import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Calendar, X } from 'lucide-react'

// Stable no-op subscribe — same pattern as CompletenessBanner.
const emptySubscribe = () => () => {}

const MS_PER_DAY = 1000 * 60 * 60 * 24

// Returns true if the prompt was dismissed within the last 14 days.
// Server snapshot returns false so the banner renders on the server;
// if they differ React re-renders client-side without a hydration error.
function useReassessmentDismissed(key: string) {
  return useSyncExternalStore(
    emptySubscribe,
    () => {
      const stored = localStorage.getItem(key)
      if (!stored) return false
      const daysSinceDismiss = Math.floor((Date.now() - new Date(stored).getTime()) / MS_PER_DAY)
      return daysSinceDismiss < 14
    },
    () => false
  )
}

interface Props {
  clientId: string
  assessmentId: string
  clientName: string
  daysSince: number
}

export function ReassessmentPrompt({ clientId, assessmentId, clientName, daysSince }: Props) {
  const storageKey = `reassessment-dismissed-${clientId}-${assessmentId}`
  const isDismissed = useReassessmentDismissed(storageKey)
  const [clicked, setClicked] = useState(false)

  if (isDismissed || clicked) return null

  const weeks = Math.floor(daysSince / 7)

  function handleDismiss() {
    localStorage.setItem(storageKey, new Date().toISOString())
    setClicked(true)
  }

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border-subtle bg-bg-secondary px-4 py-3">
      <Calendar size={16} className="text-text-tertiary mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <p className="body-sm text-text-secondary">
          It&rsquo;s been {weeks} {weeks === 1 ? 'week' : 'weeks'} since {clientName}&rsquo;s
          last assessment. Consider running a follow-up to track progress.
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href={`/clients/${clientId}/assessment`}
          className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors underline underline-offset-2 whitespace-nowrap"
        >
          Record assessment →
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss reassessment reminder"
          className="min-h-touch flex items-center px-3 text-text-tertiary hover:text-text-secondary transition-colors"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
