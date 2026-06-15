'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Database } from '@/types/database.types'

type SessionLogRow = Database['public']['Tables']['session_logs']['Row']

export interface ExerciseLogDisplay {
  actual_sets: number | null
  actual_reps: number | null
  actual_weight: string | null
  exerciseName: string
}

interface Props {
  sessionId: string | undefined
  clientId: string
  workoutId: string
  sessionLog: SessionLogRow | null
  initialCompleted: string
  exerciseLogs: ExerciseLogDisplay[]
  returnTo?: string
}

const COMPLETION_OPTIONS = [
  { value: 'full', label: 'Full session' },
  { value: 'partial', label: 'Partial' },
  { value: 'skipped', label: 'Cancelled' },
] as const

const ENERGY_LABELS: Record<number, string> = {
  1: 'Very low',
  2: 'Low',
  3: 'Moderate',
  4: 'Good',
  5: 'Excellent',
}

export function SessionNotesForm({
  sessionId,
  clientId,
  workoutId,
  sessionLog,
  initialCompleted,
  exerciseLogs,
  returnTo,
}: Props) {
  const router = useRouter()

  const [completed, setCompleted] = useState<string>(initialCompleted)
  const [energyLevel, setEnergyLevel] = useState<number | null>(sessionLog?.energy_level ?? null)
  const [painNotes, setPainNotes] = useState(sessionLog?.pain_notes ?? '')
  const [wentWell, setWentWell] = useState(sessionLog?.went_well ?? '')
  const [avoidNext, setAvoidNext] = useState(sessionLog?.avoid_next ?? '')
  const [mobilityObservations, setMobilityObservations] = useState(
    sessionLog?.mobility_observations ?? ''
  )
  const [nextFocus, setNextFocus] = useState(sessionLog?.next_focus ?? '')
  const [saving, setSaving] = useState(false)

  const workoutPath = `/clients/${clientId}/workouts/${workoutId}`
  const exitPath = returnTo ?? workoutPath
  const returnsToToday = returnTo === '/today'

  async function handleSave() {
    setSaving(true)
    try {
      if (sessionId) {
        await fetch(`/api/v1/sessions/${sessionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            completed,
            energy_level: energyLevel,
            pain_notes: painNotes || null,
            went_well: wentWell || null,
            avoid_next: avoidNext || null,
            mobility_observations: mobilityObservations || null,
            next_focus: nextFocus || null,
          }),
        })
      }
    } catch {
      // Navigate regardless — deferred API pattern (PATCH /api/v1/sessions/[sessionId] built in Step 9)
    } finally {
      router.push(exitPath)
    }
  }

  function handleSkip() {
    router.push(exitPath)
  }

  function handleEnergyClick(n: number) {
    setEnergyLevel(prev => (prev === n ? null : n))
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* 1 — Next session focus — first because the client is still present */}
      <section className="space-y-4">
        <p className="overline">Next Session</p>
        <div className="space-y-2">
          <label htmlFor="next-focus" className="input-label">
            Next focus
          </label>
          <input
            id="next-focus"
            type="text"
            value={nextFocus}
            onChange={e => setNextFocus(e.target.value)}
            placeholder="Primary focus for the next session..."
            className="input w-full"
          />
        </div>
      </section>

      {/* 2 — What to remember — while still fresh */}
      <section className="space-y-6">
        <p className="overline">What to Remember</p>

        <div className="space-y-2">
          <label htmlFor="went-well" className="input-label">
            Went well
          </label>
          <textarea
            id="went-well"
            value={wentWell}
            onChange={e => setWentWell(e.target.value)}
            placeholder="Exercises or moments that went particularly well..."
            rows={3}
            className="input w-full min-h-[80px] resize-y"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="avoid-next" className="input-label">
            Modify next time
          </label>
          <textarea
            id="avoid-next"
            value={avoidNext}
            onChange={e => setAvoidNext(e.target.value)}
            placeholder="What to approach differently, reduce, or avoid next session..."
            rows={3}
            className="input w-full min-h-[80px] resize-y"
          />
        </div>
      </section>

      {/* 3 — Session detail — completion, energy, pain, mobility */}
      <section className="space-y-6">
        <p className="overline">Session Detail</p>

        {/* Completion status — segmented control */}
        <div className="space-y-2">
          <p className="input-label">Completion</p>
          <div
            className="flex border border-border-subtle rounded-lg overflow-hidden"
            role="group"
            aria-label="Completion status"
          >
            {COMPLETION_OPTIONS.map((opt, i) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCompleted(opt.value)}
                aria-pressed={completed === opt.value}
                className={[
                  'flex-1 font-sans text-sm py-3 transition-colors min-h-[44px]',
                  i > 0 ? 'border-l border-border-subtle' : '',
                  completed === opt.value
                    ? 'bg-text-primary text-bg-primary font-medium'
                    : 'bg-bg-primary text-text-secondary hover:bg-bg-secondary',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Energy level — 5 circles */}
        <div className="space-y-2">
          <p className="input-label">Energy level</p>
          <div className="flex items-center gap-3">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => handleEnergyClick(n)}
                aria-label={`Energy level ${n} — ${ENERGY_LABELS[n]}`}
                aria-pressed={energyLevel !== null && n <= energyLevel}
                className={[
                  'w-11 h-11 rounded-full border-2 transition-colors',
                  energyLevel !== null && n <= energyLevel
                    ? 'bg-accent-complete border-accent-complete'
                    : 'bg-transparent border-border-medium hover:border-text-secondary',
                ].join(' ')}
              />
            ))}
            {energyLevel !== null && (
              <span className="font-sans text-sm text-text-secondary ml-1">
                {ENERGY_LABELS[energyLevel]}
              </span>
            )}
          </div>
        </div>

        {/* Pain notes */}
        <div className="space-y-2">
          <label htmlFor="pain-notes" className="input-label">
            Pain or discomfort
          </label>
          <textarea
            id="pain-notes"
            value={painNotes}
            onChange={e => setPainNotes(e.target.value)}
            placeholder="Any pain or discomfort observed during the session..."
            rows={3}
            className="input w-full min-h-[80px] resize-y"
          />
        </div>

        {/* Mobility */}
        <div className="space-y-2">
          <label htmlFor="mobility" className="input-label">
            Mobility observations
          </label>
          <textarea
            id="mobility"
            value={mobilityObservations}
            onChange={e => setMobilityObservations(e.target.value)}
            placeholder="Balance, coordination, range of motion observations..."
            rows={3}
            className="input w-full min-h-[80px] resize-y"
          />
        </div>
      </section>

      {/* Actual weights — read-only summary from session_exercise_logs */}
      {exerciseLogs.length > 0 && (
        <section className="space-y-4">
          <p className="overline">Actual Weights Used</p>
          <div className="card-secondary space-y-2">
            {exerciseLogs.map((log, i) => {
              const setsReps =
                log.actual_sets != null
                  ? `${log.actual_sets} × ${log.actual_reps ?? '—'}`
                  : null
              const parts = [setsReps, log.actual_weight].filter(Boolean).join(' / ')
              return (
                <p key={i} className="font-sans text-sm text-text-secondary">
                  <span className="font-medium text-text-primary">{log.exerciseName}</span>
                  {parts ? `: ${parts}` : ''}{' '}
                  <span className="text-text-tertiary">(logged)</span>
                </p>
              )
            })}
          </div>
        </section>
      )}

      {/* Actions — Skip is a real button, not an invisible ghost */}
      <div className="flex flex-col gap-3 pt-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={['btn-primary w-full min-h-[44px]', saving ? 'opacity-60 cursor-not-allowed' : ''].join(' ')}
        >
          {saving ? 'Saving…' : returnsToToday ? 'Save & return to Today' : 'Save notes'}
        </button>
        <button
          type="button"
          onClick={handleSkip}
          className="btn-secondary w-full min-h-[44px] font-sans text-sm"
        >
          Skip for now
        </button>
      </div>
    </div>
  )
}
