'use client'

import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { FastEntryMode } from '@/components/workouts/FastEntryMode'
import { FullBuilderMode } from '@/components/workouts/FullBuilderMode'
import { makeExerciseRow } from '@/components/workouts/builder-types'
import type { BuilderItem, BuilderExerciseRow } from '@/components/workouts/builder-types'
import { cn } from '@/lib/utils'

interface HydrateExercise {
  name: string | null
  exercise_id: string | null
  sets: number | null
  reps: number | null
  weight: string | null
  duration_sec: number | null
  trainer_cue: string | null
  modifications: string | null
  exercises: { name: string; category: string } | null
}

interface Props {
  clientId: string
  clientName: string
  initialWorkoutId?: string
  returnTo?: string
}

type Mode = 'fast' | 'full'

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function WorkoutBuilder({ clientId, clientName, initialWorkoutId, returnTo }: Props) {
  const [mode, setMode] = useState<Mode>('full')
  const [loading, setLoading] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  // Ref-level guard prevents a rapid double-tap from firing two concurrent saves
  // before the React re-render disables the button via the loading prop.
  const saving = useRef(false)

  // Shared across both modes — exercises (and dividers in full mode)
  const [items, setItems] = useState<BuilderItem[]>([makeExerciseRow()])

  // Shared header fields
  const [date, setDate] = useState(todayISO)
  const [sessionFocus, setSessionFocus] = useState('')
  const [trainerNotes, setTrainerNotes] = useState('')

  // Full builder only
  const [sessionLengthMin, setSessionLengthMin] = useState<number | null>(null)
  const [intensity, setIntensity] = useState('')
  const [equipmentAvailable, setEquipmentAvailable] = useState<string[]>([])
  const [limitationsToday, setLimitationsToday] = useState('')

  useEffect(() => {
    if (!initialWorkoutId) return
    fetch(`/api/v1/clients/${clientId}/workouts/${initialWorkoutId}`)
      .then(res => res.json())
      .then(({ data }) => {
        if (!data?.workout || !data?.exercises) return
        const w = data.workout as {
          date: string
          session_focus: string | null
          trainer_notes: string | null
          session_length_min: number | null
          intensity: string | null
          equipment_available: unknown
          limitations_today: string | null
          entry_mode: string | null
        }
        const exs = data.exercises as HydrateExercise[]

        setDate(w.date ?? todayISO())
        setSessionFocus(w.session_focus ?? '')
        setTrainerNotes(w.trainer_notes ?? '')
        setSessionLengthMin(w.session_length_min ?? null)
        setIntensity(w.intensity ?? '')
        setEquipmentAvailable(Array.isArray(w.equipment_available) ? (w.equipment_available as string[]) : [])
        setLimitationsToday(w.limitations_today ?? '')
        if (w.entry_mode === 'fast' || w.entry_mode === 'full') setMode(w.entry_mode)
        setItems(exs.map(ex => makeExerciseRow({
          exercise_id: ex.exercise_id ?? null,
          name: ex.name ?? ex.exercises?.name ?? '',
          category: ex.exercises?.category ?? null,
          sets: ex.sets ?? 3,
          reps: ex.reps ?? null,
          weight: ex.weight ?? '',
          duration_sec: ex.duration_sec ?? null,
          trainer_cue: ex.trainer_cue ?? '',
          modifications: ex.modifications ?? '',
        })))
      })
      .catch(() => {
        toast.error('Could not load workout for editing')
      })
  }, [initialWorkoutId, clientId])

  const exercises = items.filter(
    (item): item is BuilderExerciseRow => item.type === 'exercise'
  )

  async function handleSave(andPrint = false) {
    if (saving.current) return
    const namedExercises = exercises.filter(e => e.name.trim())
    if (namedExercises.length === 0) {
      const msg = 'Add at least one exercise before saving'
      setSaveError(msg)
      toast.error(msg)
      return
    }

    const isEdit = !!initialWorkoutId
    const url = isEdit
      ? `/api/v1/clients/${clientId}/workouts/${initialWorkoutId}`
      : `/api/v1/clients/${clientId}/workouts`

    saving.current = true
    setSaveError(null)
    setLoading(true)
    try {
      // Zod schemas use .optional() (not .nullish()) — JSON.stringify omits undefined,
      // which passes Zod validation. Explicit null does not pass .optional().
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entry_mode: mode,
          date,
          session_focus: sessionFocus || undefined,
          session_length_min: sessionLengthMin ?? undefined,
          intensity: (intensity as string) || undefined,
          equipment_available: equipmentAvailable,
          limitations_today: limitationsToday || undefined,
          trainer_notes: trainerNotes || undefined,
          exercises: namedExercises.map((ex, i) => ({
            exercise_id: ex.exercise_id ?? undefined,
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps ?? undefined,
            weight: ex.weight || undefined,
            duration_sec: ex.duration_sec ?? undefined,
            trainer_cue: ex.trainer_cue || undefined,
            modifications: ex.modifications || undefined,
            order_index: i,
          })),
        }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Request failed', code: 'UNKNOWN' }))
        const msg = body.error ?? 'Failed to save workout'
        setSaveError(msg)
        toast.error(msg)
        return
      }

      let savedWorkoutId: string
      if (isEdit) {
        savedWorkoutId = initialWorkoutId
      } else {
        const { data } = await res.json()
        savedWorkoutId = data.workout.id
      }

      if (andPrint) {
        window.open(`/clients/${clientId}/workouts/${savedWorkoutId}/print`, '_blank')
      }
      toast.success(isEdit ? 'Workout changes saved' : 'Workout saved')
      // Hard navigation ensures the destination server component always fetches
      // fresh data (avoids any App Router client cache returning stale state).
      window.location.assign(returnTo ?? `/clients/${clientId}/workouts/${savedWorkoutId}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save workout'
      setSaveError(msg)
      toast.error(msg)
    } finally {
      saving.current = false
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {saveError && (
        <div className="border-l-4 border-status-error bg-status-error-bg rounded-r-lg px-4 py-3 font-sans text-sm text-status-error" role="alert">
          <span className="font-semibold">Save failed: </span>{saveError}
        </div>
      )}

      {/* Mode toggle */}
      <div className="flex justify-center">
        <div className="bg-bg-secondary rounded-lg p-1 flex w-full max-w-xs">
          {(['fast', 'full'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                'flex-1 rounded-md py-2 px-4 text-sm font-medium font-sans transition-all min-h-touch',
                mode === m
                  ? 'bg-bg-primary border border-border-medium text-text-primary shadow-sm'
                  : 'text-text-secondary'
              )}
            >
              {m === 'fast' ? 'Quick' : 'Detailed'}
            </button>
          ))}
        </div>
      </div>

      {mode === 'fast' ? (
        <FastEntryMode
          clientName={clientName}
          date={date}
          onDateChange={setDate}
          sessionFocus={sessionFocus}
          onSessionFocusChange={setSessionFocus}
          trainerNotes={trainerNotes}
          onTrainerNotesChange={setTrainerNotes}
          items={items}
          onItemsChange={setItems}
          onSave={() => handleSave(false)}
          onSaveAndPrint={() => handleSave(true)}
          loading={loading}
          isEdit={!!initialWorkoutId}
        />
      ) : (
        <FullBuilderMode
          clientId={clientId}
          date={date}
          onDateChange={setDate}
          sessionFocus={sessionFocus}
          onSessionFocusChange={setSessionFocus}
          sessionLengthMin={sessionLengthMin}
          onSessionLengthChange={setSessionLengthMin}
          intensity={intensity}
          onIntensityChange={setIntensity}
          equipmentAvailable={equipmentAvailable}
          onEquipmentChange={setEquipmentAvailable}
          limitationsToday={limitationsToday}
          onLimitationsChange={setLimitationsToday}
          trainerNotes={trainerNotes}
          onTrainerNotesChange={setTrainerNotes}
          items={items}
          onItemsChange={setItems}
          onSave={() => handleSave(false)}
          onSaveAndPrint={() => handleSave(true)}
          loading={loading}
          isEdit={!!initialWorkoutId}
        />
      )}
    </div>
  )
}
