'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface Props {
  clientId: string
  clientName: string
  isInitial: boolean
  previousDate: string | null
}

export function AssessmentForm({ clientId, clientName, isInitial, previousDate }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0])
  const [sitToStandReps, setSitToStandReps] = useState('')
  const [balanceLeft, setBalanceLeft] = useState('')
  const [balanceRight, setBalanceRight] = useState('')
  const [gripStrength, setGripStrength] = useState('')
  const [painLevel, setPainLevel] = useState<number | null>(null)
  const [romNotes, setRomNotes] = useState('')
  const [trainerNotes, setTrainerNotes] = useState('')

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const body = {
      date,
      sit_to_stand_reps: sitToStandReps !== '' ? parseInt(sitToStandReps, 10) : undefined,
      balance_left_sec: balanceLeft !== '' ? parseInt(balanceLeft, 10) : undefined,
      balance_right_sec: balanceRight !== '' ? parseInt(balanceRight, 10) : undefined,
      grip_strength: gripStrength.trim() || undefined,
      pain_level: painLevel ?? undefined,
      rom_notes: romNotes.trim() || undefined,
      trainer_notes: trainerNotes.trim() || undefined,
    }

    try {
      const res = await fetch(`/api/v1/clients/${clientId}/assessments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Failed to save assessment.')
        return
      }
      router.push(`/clients/${clientId}`)
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-semibold text-text-primary">
          {isInitial ? 'Initial Assessment' : 'Follow-up Assessment'}
          <span className="text-text-secondary"> — {clientName}</span>
        </h1>
        {!isInitial && previousDate && (
          <p className="font-sans text-sm text-text-secondary mt-1">
            Previous: {previousDate}
          </p>
        )}
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-5">

        {/* Date */}
        <div className="card-secondary">
          <label className="input-label" htmlFor="assessment-date">Assessment date</label>
          <input
            id="assessment-date"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input"
            required
          />
        </div>

        {/* 30-second sit-to-stand */}
        <div className="card-secondary flex flex-col gap-3">
          <div>
            <p className="font-sans text-sm font-semibold text-text-primary">30-second sit-to-stand</p>
            <p className="font-sans text-xs text-text-tertiary mt-0.5">Count completed repetitions in 30 seconds</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="sit-to-stand"
              type="number"
              min="0"
              value={sitToStandReps}
              onChange={e => setSitToStandReps(e.target.value)}
              className="input w-28"
              placeholder="—"
              aria-label="Sit-to-stand repetitions"
            />
            <span className="font-sans text-sm text-text-secondary">reps</span>
          </div>
        </div>

        {/* Balance hold */}
        <div className="card-secondary flex flex-col gap-3">
          <div>
            <p className="font-sans text-sm font-semibold text-text-primary">Balance hold</p>
            <p className="font-sans text-xs text-text-tertiary mt-0.5">Single-leg stance, eyes open</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label" htmlFor="balance-left">Left</label>
              <div className="flex items-center gap-2">
                <input
                  id="balance-left"
                  type="number"
                  min="0"
                  value={balanceLeft}
                  onChange={e => setBalanceLeft(e.target.value)}
                  className="input"
                  placeholder="—"
                />
                <span className="font-sans text-sm text-text-secondary shrink-0">sec</span>
              </div>
            </div>
            <div>
              <label className="input-label" htmlFor="balance-right">Right</label>
              <div className="flex items-center gap-2">
                <input
                  id="balance-right"
                  type="number"
                  min="0"
                  value={balanceRight}
                  onChange={e => setBalanceRight(e.target.value)}
                  className="input"
                  placeholder="—"
                />
                <span className="font-sans text-sm text-text-secondary shrink-0">sec</span>
              </div>
            </div>
          </div>
        </div>

        {/* Grip strength */}
        <div className="card-secondary flex flex-col gap-3">
          <p className="font-sans text-sm font-semibold text-text-primary">Grip strength</p>
          <input
            id="grip-strength"
            type="text"
            value={gripStrength}
            onChange={e => setGripStrength(e.target.value)}
            className="input"
            placeholder="e.g. 28kg left, 32kg right"
          />
        </div>

        {/* Pain level */}
        <div className="card-secondary flex flex-col gap-3">
          <div>
            <p className="font-sans text-sm font-semibold text-text-primary">Pain level at assessment</p>
            <p className="font-sans text-xs text-text-tertiary mt-0.5">0 = no pain, 10 = worst imaginable</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pain level 0 to 10">
            {Array.from({ length: 11 }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPainLevel(painLevel === i ? null : i)}
                aria-pressed={painLevel === i}
                className={cn(
                  'min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] rounded-md font-sans text-sm font-medium border transition-colors',
                  painLevel === i
                    ? 'bg-text-primary text-bg-primary border-text-primary'
                    : 'bg-bg-primary text-text-secondary border-border-subtle hover:border-text-secondary'
                )}
              >
                {i}
              </button>
            ))}
            {painLevel !== null && (
              <button
                type="button"
                onClick={() => setPainLevel(null)}
                className="font-sans text-xs text-text-tertiary hover:text-text-secondary underline underline-offset-2 self-center ml-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* ROM notes */}
        <div className="card-secondary flex flex-col gap-3">
          <p className="font-sans text-sm font-semibold text-text-primary">Range of motion observations</p>
          <textarea
            id="rom-notes"
            value={romNotes}
            onChange={e => setRomNotes(e.target.value)}
            className="input min-h-[80px] resize-y"
            placeholder="Range of motion observations..."
          />
        </div>

        {/* Trainer notes */}
        <div className="card-secondary flex flex-col gap-3">
          <p className="font-sans text-sm font-semibold text-text-primary">Trainer notes</p>
          <textarea
            id="trainer-notes"
            value={trainerNotes}
            onChange={e => setTrainerNotes(e.target.value)}
            className="input min-h-[80px] resize-y"
            placeholder="Overall functional assessment..."
          />
        </div>

        {error && (
          <p className="font-sans text-sm text-status-error">{error}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pb-8">
          <button
            type="button"
            onClick={() => router.push(`/clients/${clientId}`)}
            className="btn-ghost"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={cn('btn-primary flex-1', loading && 'opacity-60 cursor-not-allowed')}
          >
            {loading ? 'Saving...' : 'Save assessment'}
          </button>
        </div>
      </form>
    </div>
  )
}
