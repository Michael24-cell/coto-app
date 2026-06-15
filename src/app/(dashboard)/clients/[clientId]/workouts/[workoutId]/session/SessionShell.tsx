'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SessionHeader } from '@/components/session/SessionHeader'
import { ExerciseCard } from '@/components/session/ExerciseCard'
import { RestTimer } from '@/components/session/RestTimer'
import { SubstitutionPanel } from '@/components/workouts/SubstitutionPanel'
import { saveLogOffline } from '@/lib/offline'
import { useOfflineSync } from '@/hooks/useOfflineSync'
import { useSessionGuard } from '@/hooks/useSessionGuard'
import type { ClientMedicalFlag } from '@/types/app.types'
import type { SessionExercise, LogActualData } from '@/components/session/ExerciseCard'
import type { SubstitutionTarget, SubstituteResult } from '@/components/workouts/builder-types'

interface Props {
  clientId: string
  workoutId: string
  clientName: string
  sessionFocus: string | null
  medicalFlags: ClientMedicalFlag[]
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  initialExercises: SessionExercise[]
}

const END_OPTIONS = [
  { value: 'full', label: 'Full session', description: 'All exercises completed as planned' },
  { value: 'partial', label: 'Stopped early', description: 'Worked through part of the plan' },
  { value: 'skipped', label: 'Cancelled', description: 'Did not happen — no-show or rescheduled' },
] as const

export default function SessionShell({
  clientId,
  workoutId,
  clientName,
  sessionFocus,
  medicalFlags,
  emergencyContactName,
  emergencyContactPhone,
  initialExercises,
}: Props) {
  const router = useRouter()

  // Provisional session UUID — used as session_log_id for IndexedDB pending logs
  const [provisionalSessionId] = useState(() => crypto.randomUUID())

  // Exercise list — mutable for swap support
  const [exercises, setExercises] = useState<SessionExercise[]>(initialExercises)

  // Per-exercise state
  const [completedSets, setCompletedSets] = useState<Record<string, boolean[]>>({})
  const [logActualData, setLogActualData] = useState<Record<string, LogActualData>>({})
  const [exerciseNotes, setExerciseNotes] = useState<Record<string, string>>({})

  // UI panel state
  const [openLogPanel, setOpenLogPanel] = useState<string | null>(null)
  const [openNotePanel, setOpenNotePanel] = useState<string | null>(null)
  const [swapTarget, setSwapTarget] = useState<SubstitutionTarget | null>(null)

  // Rest timer state
  const [timerOpen, setTimerOpen] = useState(false)
  const [timerDuration, setTimerDuration] = useState(60)
  const [timerRemaining, setTimerRemaining] = useState<number | null>(null)
  const [timerRunning, setTimerRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Offline sync — provides pendingCount and syncing for the header indicator
  const { pendingCount, syncing } = useOfflineSync()

  // End session sheet
  const [endingSession, setEndingSession] = useState(false)
  const [selectedCompletion, setSelectedCompletion] = useState<'full' | 'partial' | 'skipped'>('full')
  const [submittingEnd, setSubmittingEnd] = useState(false)

  // Navigation guard — prompts before leaving while session is active
  useSessionGuard(!submittingEnd)

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // ─── Set tap ───────────────────────────────────────────────────────────────

  const handleSetTap = useCallback((exerciseId: string, setIndex: number) => {
    const exercise = exercises.find(e => e.id === exerciseId)
    if (!exercise) return

    const setCount = exercise.sets ?? 1
    const current = completedSets[exerciseId] ?? Array(setCount).fill(false)
    const next = [...current]
    next[setIndex] = !next[setIndex]
    const completedCount = next.filter(Boolean).length

    setCompletedSets(prev => ({ ...prev, [exerciseId]: next }))

    // Save to IndexedDB immediately (fire and forget)
    const existing = logActualData[exerciseId]
    saveLogOffline({
      id: `${provisionalSessionId}-${exerciseId}`,
      serverId: crypto.randomUUID(),
      session_log_id: provisionalSessionId,
      workout_exercise_id: exerciseId,
      actual_sets: completedCount,
      actual_reps: existing ? (parseInt(existing.reps) || null) : exercise.reps,
      actual_weight: existing?.weight || exercise.weight,
      modification_made: existing?.modification || null,
      pain_noted: existing?.pain_noted ?? false,
      created_at: new Date().toISOString(),
    }).catch(() => {})
  }, [exercises, completedSets, logActualData, provisionalSessionId])

  // ─── Log actual ────────────────────────────────────────────────────────────

  const handleLogActualSubmit = useCallback((exerciseId: string, data: LogActualData) => {
    setLogActualData(prev => ({ ...prev, [exerciseId]: data }))

    // Update IndexedDB with actual data
    saveLogOffline({
      id: `${provisionalSessionId}-${exerciseId}`,
      serverId: crypto.randomUUID(),
      session_log_id: provisionalSessionId,
      workout_exercise_id: exerciseId,
      actual_sets: parseInt(data.sets) || null,
      actual_reps: parseInt(data.reps) || null,
      actual_weight: data.weight || null,
      modification_made: data.modification || null,
      pain_noted: data.pain_noted,
      created_at: new Date().toISOString(),
    }).catch(() => {})
  }, [provisionalSessionId])

  // ─── Exercise notes ────────────────────────────────────────────────────────

  const handleNoteBlur = useCallback((exerciseId: string, text: string) => {
    setExerciseNotes(prev => ({ ...prev, [exerciseId]: text }))
  }, [])

  // ─── Exercise swap ────────────────────────────────────────────────────────

  const handleSwapExercise = useCallback((rowId: string, result: SubstituteResult) => {
    setExercises(prev =>
      prev.map(ex =>
        ex.id === rowId
          ? {
              ...ex,
              name: result.name,
              exercise_id: result.id,
              category: result.category,
              trainer_cue: result.default_cue,
            }
          : ex
      )
    )
    // Clear log data for swapped exercise
    setLogActualData(prev => {
      const next = { ...prev }
      delete next[rowId]
      return next
    })
    setCompletedSets(prev => {
      const next = { ...prev }
      delete next[rowId]
      return next
    })
  }, [])

  // ─── Rest timer ───────────────────────────────────────────────────────────

  const handleTimerToggle = useCallback(() => {
    if (timerRunning) {
      clearInterval(timerRef.current!)
      setTimerRunning(false)
      return
    }
    const start = timerRemaining ?? timerDuration
    setTimerRemaining(start)
    setTimerRunning(true)
    timerRef.current = setInterval(() => {
      setTimerRemaining(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timerRef.current!)
          setTimerRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }, [timerRunning, timerRemaining, timerDuration])

  const handleTimerPreset = useCallback((seconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setTimerDuration(seconds)
    setTimerRemaining(seconds)
    setTimerRunning(false)
  }, [])

  const handleOpenTimer = () => {
    if (timerRemaining === null) setTimerRemaining(timerDuration)
    setTimerOpen(true)
  }

  // ─── End session ──────────────────────────────────────────────────────────

  const handleConfirmEnd = async () => {
    setSubmittingEnd(true)
    try {
      await fetch('/api/v1/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: provisionalSessionId,  // pre-assigned UUID links offline exercise logs to this record
          workout_id: workoutId,
          client_id: clientId,
          completed: selectedCompletion,
          logged_at: new Date().toISOString(),
        }),
      })
    } catch {
      // Network error — navigate regardless so the trainer is never trapped in the session view
    }
    router.push(`/clients/${clientId}/workouts/${workoutId}/notes?session=${provisionalSessionId}&completed=${selectedCompletion}&returnTo=/today`)
  }

  return (
    <div className="session-shell fixed inset-0 z-50">
      {/* Session header */}
      <SessionHeader
        clientName={clientName}
        sessionFocus={sessionFocus}
        medicalFlags={medicalFlags}
        emergencyContactName={emergencyContactName}
        emergencyContactPhone={emergencyContactPhone}
        timerRemaining={timerRemaining}
        timerRunning={timerRunning}
        pendingCount={pendingCount}
        syncing={syncing}
        onTimerClick={handleOpenTimer}
        onEndSession={() => setEndingSession(true)}
      />

      {/* Scrollable exercise list */}
      <main className="session-content overflow-y-auto flex-1">
        {exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center gap-4 px-6">
            <p className="font-sans text-text-inverse">This workout has no exercises yet.</p>
            <p className="font-sans text-sm text-text-inverse-secondary max-w-xs">
              Add exercises to the plan, then come back to run the session.
            </p>
            <Link
              href={`/clients/${clientId}/workouts/new?edit=${workoutId}`}
              className="min-h-[44px] inline-flex items-center px-5 rounded-lg border border-border-inverse text-text-inverse hover:bg-white/10 transition-colors font-sans text-sm"
            >
              Edit workout plan
            </Link>
          </div>
        ) : (
          <>
            {/* Session progress — helps trainer know where they are in the workout */}
            {(() => {
              const totalSets = exercises.reduce((sum, ex) => sum + (ex.sets ?? 1), 0)
              const doneSets = Object.values(completedSets).reduce(
                (sum, sets) => sum + sets.filter(Boolean).length, 0
              )
              const doneExercises = exercises.filter(ex => {
                const s = completedSets[ex.id] ?? []
                return s.filter(Boolean).length >= (ex.sets ?? 1)
              }).length
              const pct = totalSets > 0 ? (doneSets / totalSets) * 100 : 0
              return (
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-sans text-xs text-text-inverse-secondary uppercase tracking-wide">
                      {doneExercises} of {exercises.length} exercises
                    </span>
                    {doneSets > 0 && (
                      <span className="font-sans text-xs text-text-inverse-secondary tabular-nums">
                        {doneSets} / {totalSets} sets
                      </span>
                    )}
                  </div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent-complete rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })()}

          {exercises.map(exercise => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              completedSets={completedSets[exercise.id] ?? Array(exercise.sets ?? 1).fill(false)}
              logActual={logActualData[exercise.id] ?? null}
              note={exerciseNotes[exercise.id] ?? ''}
              isLogOpen={openLogPanel === exercise.id}
              isNoteOpen={openNotePanel === exercise.id}
              onSetTap={setIndex => handleSetTap(exercise.id, setIndex)}
              onLogActualSubmit={data => handleLogActualSubmit(exercise.id, data)}
              onNoteBlur={text => handleNoteBlur(exercise.id, text)}
              onToggleLog={() =>
                setOpenLogPanel(prev => (prev === exercise.id ? null : exercise.id))
              }
              onToggleNote={() =>
                setOpenNotePanel(prev => (prev === exercise.id ? null : exercise.id))
              }
              onSwapClick={() =>
                setSwapTarget({
                  rowId: exercise.id,
                  name: exercise.name,
                  exerciseId: exercise.exercise_id,
                  category: exercise.category,
                })
              }
            />
          ))}
          </>
        )}
        {/* Bottom padding so last card isn't flush with the viewport edge */}
        <div className="h-16" />
      </main>

      {/* Rest timer overlay */}
      <RestTimer
        open={timerOpen}
        remaining={timerRemaining}
        duration={timerDuration}
        running={timerRunning}
        onClose={() => setTimerOpen(false)}
        onToggleRunning={handleTimerToggle}
        onPreset={handleTimerPreset}
      />

      {/* Exercise substitution panel (bottom sheet, z-200) */}
      <SubstitutionPanel
        target={swapTarget}
        onSwap={handleSwapExercise}
        onClose={() => setSwapTarget(null)}
      />

      {/* End session confirmation sheet */}
      {endingSession && (
        <div className="fixed inset-0 z-[100]">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setEndingSession(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 bg-bg-inverse-raised rounded-t-2xl p-6 pb-10 max-w-2xl mx-auto">
            <h2 className="heading-card text-text-inverse mb-1">End session?</h2>
            <p className="font-sans text-sm text-text-inverse-secondary mb-5">
              How did the session go?
            </p>

            <div className="space-y-2 mb-6">
              {END_OPTIONS.map(opt => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors min-h-[56px] ${
                    selectedCompletion === opt.value
                      ? 'border-text-inverse bg-bg-inverse'
                      : 'border-border-inverse bg-bg-inverse hover:border-text-inverse-secondary'
                  }`}
                >
                  <input
                    type="radio"
                    name="completion"
                    value={opt.value}
                    checked={selectedCompletion === opt.value}
                    onChange={() => setSelectedCompletion(opt.value)}
                    className="mt-0.5 accent-text-inverse"
                  />
                  <div>
                    <p className="font-sans text-sm font-medium text-text-inverse">{opt.label}</p>
                    <p className="font-sans text-xs text-text-inverse-secondary">{opt.description}</p>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setEndingSession(false)}
                className="flex-1 btn-ghost min-h-[44px]"
              >
                Go back
              </button>
              <button
                onClick={handleConfirmEnd}
                disabled={submittingEnd}
                className="flex-1 btn-primary min-h-[44px] disabled:opacity-50"
              >
                {submittingEnd ? 'Ending…' : 'End session'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
