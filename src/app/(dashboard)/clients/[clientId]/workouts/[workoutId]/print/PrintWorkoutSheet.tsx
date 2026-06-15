'use client'

import { useEffect } from 'react'
import { format, parseISO } from 'date-fns'
import type { Database } from '@/types/database.types'

type WorkoutExerciseRow = Database['public']['Tables']['workout_exercises']['Row']
type WorkoutExerciseWithExercise = WorkoutExerciseRow & {
  exercises: { name: string; category: string } | null
}

interface Props {
  trainerName: string
  trainerBusinessName: string | null
  clientName: string
  workoutDate: string
  sessionFocus: string | null
  exercises: WorkoutExerciseWithExercise[]
  trainerNotes: string | null
}

function formatDuration(secs: number): string {
  if (secs >= 60) {
    return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  }
  return `${secs}s`
}

function ExerciseRow({ ex }: { ex: WorkoutExerciseWithExercise }) {
  const name = ex.name ?? ex.exercises?.name ?? 'Exercise'

  const detailParts: string[] = []
  if (ex.reps != null) detailParts.push(`${ex.reps} reps`)
  if (ex.weight) detailParts.push(ex.weight)
  if (ex.duration_sec != null) detailParts.push(formatDuration(ex.duration_sec))
  const detail = detailParts.join(' / ')

  const setCount = ex.sets ?? 0

  return (
    <div className="print-exercise-row">
      <div>
        <div className="print-exercise-name">{name}</div>
        {detail && <div className="print-exercise-detail">{detail}</div>}
        {ex.trainer_cue && <div className="print-cue">{ex.trainer_cue}</div>}
        {ex.modifications && (
          <div className="print-exercise-detail" style={{ fontStyle: 'italic' }}>
            Mod: {ex.modifications}
          </div>
        )}
      </div>
      {setCount > 0 && (
        <div className="print-sets-grid">
          {Array.from({ length: setCount }).map((_, i) => (
            <div key={i} className="print-set-box" />
          ))}
        </div>
      )}
    </div>
  )
}

export default function PrintWorkoutSheet({
  trainerName,
  trainerBusinessName,
  clientName,
  workoutDate,
  sessionFocus,
  exercises,
  trainerNotes,
}: Props) {
  useEffect(() => {
    const timer = setTimeout(() => window.print(), 300)
    return () => clearTimeout(timer)
  }, [])

  // Noon trick prevents timezone offset from shifting the displayed date
  const displayDate = format(parseISO(workoutDate + 'T12:00:00'), 'MMMM d, yyyy')

  const warmup = exercises.filter(ex => ex.exercises?.category === 'Warm-up')
  const cooldown = exercises.filter(ex => ex.exercises?.category === 'Cooldown')
  const mainSet = exercises.filter(
    ex => ex.exercises?.category !== 'Warm-up' && ex.exercises?.category !== 'Cooldown'
  )

  return (
    <>
      {/* Manual trigger button — hidden when printing via print CSS */}
      <div className="no-print" style={{ padding: 'var(--space-4)' }}>
        <button onClick={() => window.print()} className="btn-secondary">
          Print / Save as PDF
        </button>
      </div>

      {/* Workout sheet — all styles use print token scale only */}
      <div>
        <div className="print-header">
          <div>
            <div className="print-trainer-name">
              {trainerBusinessName ?? trainerName}
            </div>
            {trainerBusinessName && (
              <div className="print-trainer-meta">{trainerName}</div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="print-client-name">{clientName}</div>
            <div className="print-session-meta">{displayDate}</div>
            {sessionFocus && (
              <div className="print-session-meta">{sessionFocus}</div>
            )}
          </div>
        </div>

        {warmup.length > 0 && (
          <section>
            <div className="print-section-title">Warm-up</div>
            {warmup.map(ex => <ExerciseRow key={ex.id} ex={ex} />)}
          </section>
        )}

        {mainSet.length > 0 && (
          <section>
            <div className="print-section-title">Main Set</div>
            {mainSet.map(ex => <ExerciseRow key={ex.id} ex={ex} />)}
          </section>
        )}

        {cooldown.length > 0 && (
          <section>
            <div className="print-section-title">Cooldown</div>
            {cooldown.map(ex => <ExerciseRow key={ex.id} ex={ex} />)}
          </section>
        )}

        {trainerNotes && (
          <div className="print-notes-section">
            <div className="print-section-title">Session Notes</div>
            <div className="print-cue">{trainerNotes}</div>
          </div>
        )}
      </div>
    </>
  )
}
