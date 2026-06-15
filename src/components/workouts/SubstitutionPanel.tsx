'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import type { SubstituteResult, SubstitutionTarget } from './builder-types'
import { cn } from '@/lib/utils'

interface Props {
  target: SubstitutionTarget | null
  onSwap: (rowId: string, result: SubstituteResult) => void
  onClose: () => void
}

export function SubstitutionPanel({ target, onSwap, onClose }: Props) {
  const [results, setResults] = useState<SubstituteResult[]>([])
  // Track which category+exerciseId we last fetched for — used to derive loading state
  // without a synchronous setState in the effect body.
  const [resultsFor, setResultsFor] = useState<string | null>(null)

  const targetKey = target?.category
    ? `${target.category}__${target.exerciseId ?? ''}`
    : null
  const isLoading = targetKey !== null && resultsFor !== targetKey

  useEffect(() => {
    if (!target?.category) return

    const key = `${target.category}__${target.exerciseId ?? ''}`
    const params = new URLSearchParams({ category: target.category })
    if (target.exerciseId) params.set('exerciseId', target.exerciseId)

    let cancelled = false
    fetch(`/api/v1/exercises/substitutes?${params}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(json => {
        if (!cancelled) {
          setResults(json.data ?? [])
          setResultsFor(key)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResults([])
          setResultsFor(key)
        }
      })

    return () => {
      cancelled = true
    }
  }, [target?.category, target?.exerciseId])

  return (
    <div
      className={cn(
        'fixed inset-0 z-[200] transition-opacity duration-300',
        target ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      )}
    >
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      <div
        className={cn(
          'absolute bg-bg-primary shadow-xl overflow-y-auto transition-transform duration-300',
          'bottom-0 left-0 right-0 rounded-t-2xl max-h-[80vh]',
          'sm:inset-y-0 sm:left-auto sm:right-0 sm:rounded-none sm:w-96 sm:max-h-none',
          target
            ? 'translate-y-0 sm:translate-x-0'
            : 'translate-y-full sm:translate-y-0 sm:translate-x-full'
        )}
      >
        {/* Header */}
        <div className="sticky top-0 bg-bg-primary border-b border-border-subtle px-5 py-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="heading-card">Swap {target?.name ?? 'exercise'}</h2>
            {target?.category && (
              <p className="text-sm text-text-secondary font-sans mt-0.5">
                Similar exercises — {target.category}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="min-h-touch min-w-[44px] flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
            aria-label="Close panel"
          >
            <X size={20} />
          </button>
        </div>

        {/* Keep current */}
        <button
          onClick={onClose}
          className="w-full px-5 py-4 text-left text-sm font-medium font-sans text-text-secondary hover:bg-bg-secondary transition-colors border-b border-border-subtle min-h-touch flex items-center"
        >
          Keep current exercise
        </button>

        {/* Alternatives */}
        <div className="px-4 py-3 flex flex-col gap-2">
          {!target?.category ? (
            <p className="text-sm text-text-tertiary font-sans py-4 text-center">
              Select from the exercise library to find alternatives for this exercise.
            </p>
          ) : isLoading ? (
            <p className="text-sm text-text-tertiary font-sans py-4 text-center">
              Finding alternatives…
            </p>
          ) : results.length === 0 ? (
            <p className="text-sm text-text-tertiary font-sans py-4 text-center">
              No alternatives found in this category.
            </p>
          ) : (
            results.map(result => (
              <button
                key={result.id}
                onClick={() => {
                  onSwap(target!.rowId, result)
                  onClose()
                }}
                className="w-full text-left card-secondary hover:border-border-strong transition-colors"
              >
                <p className="text-sm font-medium font-sans text-text-primary">{result.name}</p>
                {result.equipment_needed && (
                  <p className="text-xs text-text-tertiary font-sans mt-0.5">
                    {result.equipment_needed}
                  </p>
                )}
                {result.default_cue && (
                  <p className="text-xs italic text-text-secondary font-sans mt-1 line-clamp-2">
                    {result.default_cue}
                  </p>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
