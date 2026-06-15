'use client'

import { useState, useEffect, useRef, forwardRef, useCallback } from 'react'
import type { ExerciseResult } from './builder-types'
import { cn } from '@/lib/utils'

interface Props {
  value: string
  onChange: (name: string, exerciseId: string | null, defaultCue?: string | null, category?: string | null) => void
  placeholder?: string
  className?: string
}

export const ExerciseAutocomplete = forwardRef<HTMLInputElement, Props>(
  function ExerciseAutocomplete({ value, onChange, placeholder, className }, ref) {
    const [query, setQuery] = useState(value)
    const [results, setResults] = useState<ExerciseResult[]>([])
    const [open, setOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Sync local query when value changes externally (e.g. template load)
    useEffect(() => {
      setQuery(value)
    }, [value])

    const fetchResults = useCallback((q: string) => {
      if (q.length < 2) {
        setResults([])
        setOpen(false)
        return
      }
      fetch(`/api/v1/exercises/search?q=${encodeURIComponent(q)}`)
        .then(r => (r.ok ? r.json() : Promise.reject()))
        .then(json => {
          const items: ExerciseResult[] = (json.data ?? []).slice(0, 6)
          setResults(items)
          setOpen(items.length > 0)
          setActiveIndex(-1)
        })
        .catch(() => {
          setResults([])
          setOpen(false)
        })
    }, [])

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
      const text = e.target.value
      setQuery(text)
      onChange(text, null)
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => fetchResults(text), 200)
    }

    function selectResult(result: ExerciseResult) {
      setQuery(result.name)
      setResults([])
      setOpen(false)
      setActiveIndex(-1)
      onChange(result.name, result.id, result.default_cue, result.category)
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
      if (!open) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex(i => Math.min(i + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex(i => Math.max(i - 1, -1))
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault()
        selectResult(results[activeIndex])
      } else if (e.key === 'Escape') {
        setOpen(false)
        setActiveIndex(-1)
      }
    }

    return (
      <div className="relative flex-1 min-w-0">
        <input
          ref={ref}
          className={cn('input w-full', className)}
          placeholder={placeholder ?? 'Exercise name'}
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={() => setOpen(false)}
          autoComplete="off"
        />
        {open && results.length > 0 && (
          <ul
            className="absolute left-0 top-full mt-1 w-full bg-bg-primary border border-border-medium rounded-lg shadow-md z-50 overflow-hidden"
            role="listbox"
          >
            {results.map((result, idx) => (
              <li
                key={result.id}
                role="option"
                aria-selected={idx === activeIndex}
                onMouseDown={e => e.preventDefault()}
                onClick={() => selectResult(result)}
                className={cn(
                  'px-3 py-2 text-sm font-sans cursor-pointer flex items-center justify-between gap-2 min-h-touch',
                  idx === activeIndex
                    ? 'bg-bg-secondary text-text-primary'
                    : 'text-text-primary hover:bg-bg-secondary'
                )}
              >
                <span className="truncate">{result.name}</span>
                <span className="text-xs text-text-tertiary flex-shrink-0 capitalize">
                  {result.category}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }
)
