'use client'

import { X } from 'lucide-react'

interface Props {
  open: boolean
  remaining: number | null
  duration: number
  running: boolean
  onClose: () => void
  onToggleRunning: () => void
  onPreset: (seconds: number) => void
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

const PRESETS = [
  { label: '30s', seconds: 30 },
  { label: '1 min', seconds: 60 },
  { label: '90s', seconds: 90 },
  { label: '2 min', seconds: 120 },
]

export function RestTimer({ open, remaining, duration, running, onClose, onToggleRunning, onPreset }: Props) {
  if (!open) return null

  const displaySeconds = remaining ?? duration
  const progress = remaining !== null ? remaining / duration : 1

  return (
    <div
      className="fixed inset-0 z-[60] bg-bg-inverse flex flex-col items-center justify-center"
      onClick={onToggleRunning}
    >
      {/* Close button */}
      <button
        onClick={e => { e.stopPropagation(); onClose() }}
        className="absolute top-6 right-6 min-h-[44px] min-w-[44px] flex items-center justify-center text-text-inverse-secondary hover:text-text-inverse transition-colors"
        aria-label="Close timer"
      >
        <X size={24} />
      </button>

      {/* Countdown */}
      <div className="session-timer mb-2" aria-live="polite">
        {formatTime(displaySeconds)}
      </div>

      {/* Running state label */}
      <p className="font-sans text-sm text-text-inverse-secondary mb-10">
        {running ? 'Tap anywhere to pause' : remaining === 0 ? 'Time\'s up' : 'Tap anywhere to start'}
      </p>

      {/* Progress bar */}
      <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden mb-10">
        <div
          className="h-full bg-accent-complete rounded-full transition-all duration-1000"
          style={{ width: `${(1 - progress) * 100}%` }}
        />
      </div>

      {/* Preset buttons */}
      <div className="flex gap-3" onClick={e => e.stopPropagation()}>
        {PRESETS.map(preset => (
          <button
            key={preset.seconds}
            onClick={() => onPreset(preset.seconds)}
            className={`min-h-[44px] px-4 rounded-lg border font-sans text-sm transition-colors ${
              duration === preset.seconds
                ? 'border-text-inverse text-text-inverse bg-white/10'
                : 'border-border-inverse text-text-inverse-secondary hover:border-text-inverse-secondary hover:text-text-inverse'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  )
}
