'use client'

import { useState, useRef } from 'react'
import { CheckCircle2, RefreshCw, ClipboardList, StickyNote, AlertTriangle, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SessionExercise {
  id: string
  name: string
  sets: number | null
  reps: number | null
  weight: string | null
  duration_sec: number | null
  trainer_cue: string | null
  exercise_id: string | null
  category: string | null
  modifications: string | null
}

export interface LogActualData {
  sets: string
  reps: string
  weight: string
  modification: string
  pain_noted: boolean
}

interface Props {
  exercise: SessionExercise
  completedSets: boolean[]
  logActual: LogActualData | null
  note: string
  isLogOpen: boolean
  isNoteOpen: boolean
  onSetTap: (setIndex: number) => void
  onLogActualSubmit: (data: LogActualData) => void
  onNoteBlur: (text: string) => void
  onToggleLog: () => void
  onToggleNote: () => void
  onSwapClick: () => void
}

function formatTarget(ex: SessionExercise): string {
  const parts: string[] = []
  if (ex.sets && ex.reps) parts.push(`${ex.sets} × ${ex.reps}`)
  else if (ex.sets) parts.push(`${ex.sets} sets`)
  if (ex.weight) parts.push(ex.weight)
  if (ex.duration_sec) {
    const m = Math.floor(ex.duration_sec / 60)
    const s = ex.duration_sec % 60
    parts.push(m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`)
  }
  return parts.join(' · ')
}

export function ExerciseCard({
  exercise,
  completedSets,
  logActual,
  note,
  isLogOpen,
  isNoteOpen,
  onSetTap,
  onLogActualSubmit,
  onToggleLog,
  onToggleNote,
  onSwapClick,
  onNoteBlur,
}: Props) {
  const setCount = exercise.sets ?? 1

  const [formSets, setFormSets] = useState(logActual?.sets ?? String(exercise.sets ?? ''))
  const [formReps, setFormReps] = useState(logActual?.reps ?? String(exercise.reps ?? ''))
  const [formWeight, setFormWeight] = useState(logActual?.weight ?? exercise.weight ?? '')
  const [formMod, setFormMod] = useState(logActual?.modification ?? '')
  const [formPain, setFormPain] = useState(logActual?.pain_noted ?? false)

  const [noteText, setNoteText] = useState(note)
  const noteRef = useRef<HTMLTextAreaElement>(null)

  const handleLogDone = () => {
    onLogActualSubmit({
      sets: formSets,
      reps: formReps,
      weight: formWeight,
      modification: formMod,
      pain_noted: formPain,
    })
    onToggleLog()
  }

  const targetText = formatTarget(exercise)
  const completedCount = completedSets.filter(Boolean).length
  const allComplete = completedCount >= setCount && setCount > 0

  return (
    <div
      className="session-exercise-card"
      style={allComplete ? { borderLeftColor: 'var(--accent-complete)', borderLeftWidth: '3px' } : undefined}
    >
      {/* Exercise name + complete check */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <p className="session-exercise-name">{exercise.name}</p>
        {allComplete && (
          <CheckCircle2 size={20} className="text-accent-complete shrink-0 mt-1" aria-label="Complete" />
        )}
      </div>

      {/* Target — shown prominently so the trainer sees it before tapping sets */}
      {targetText && (
        <p className="font-sans text-base font-semibold text-text-inverse tabular-nums mb-2">
          {targetText}
          {logActual && (
            <span className="ml-2 font-sans text-xs font-normal text-accent-complete">✓ logged</span>
          )}
        </p>
      )}

      {/* Coaching cue */}
      {exercise.trainer_cue && (
        <p className="session-exercise-cue">{exercise.trainer_cue}</p>
      )}

      {/* Set circles — primary tap action */}
      <div className="flex items-center gap-3 flex-wrap py-4 border-t border-border-inverse">
        {Array.from({ length: setCount }).map((_, i) => {
          const done = completedSets[i] ?? false
          return (
            <button
              key={i}
              onClick={() => onSetTap(i)}
              aria-label={done ? `Set ${i + 1} complete — tap to undo` : `Mark set ${i + 1} complete`}
              className={cn(
                'w-12 h-12 rounded-full flex items-center justify-center transition-all duration-150 border-2',
                done
                  ? 'border-accent-complete bg-accent-complete text-white'
                  : 'border-border-inverse text-text-inverse-secondary hover:border-text-inverse hover:text-text-inverse'
              )}
            >
              {done ? (
                <CheckCircle2 size={20} aria-hidden="true" />
              ) : (
                <span className="font-sans text-sm font-semibold">{i + 1}</span>
              )}
            </button>
          )
        })}
        {setCount > 0 && (
          <span className="font-sans text-sm text-text-inverse-secondary ml-1">
            {completedCount} / {setCount}
          </span>
        )}
      </div>

      {/* Saved note display */}
      {note && !isNoteOpen && (
        <p className="font-sans text-xs italic text-text-inverse-secondary mb-2 leading-relaxed">
          {note}
        </p>
      )}

      {/* Nudge to log weights after all sets done */}
      {allComplete && !logActual && !isLogOpen && (
        <p className="font-sans text-xs text-text-inverse-secondary mb-3">
          All sets done.{' '}
          <button
            onClick={onToggleLog}
            className="text-accent-complete underline underline-offset-2"
          >
            Log weights used?
          </button>
        </p>
      )}

      {/* Action row — pill buttons with visible borders so they feel tappable */}
      <div className="flex items-center gap-2 pt-3 border-t border-border-inverse flex-wrap">
        <button
          onClick={onToggleLog}
          className={cn(
            'flex items-center gap-2 px-3 min-h-[44px] rounded-full font-sans text-sm transition-colors border',
            isLogOpen
              ? 'bg-white/15 border-text-inverse-secondary text-text-inverse'
              : 'border-border-inverse text-text-inverse-secondary hover:border-text-inverse-secondary hover:text-text-inverse hover:bg-white/5'
          )}
        >
          <ClipboardList size={15} aria-hidden="true" />
          Log weights
        </button>

        {/* Discomfort — quick top-level flag, no need to open log panel */}
        <button
          onClick={() => {
            const newPain = !formPain
            setFormPain(newPain)
            onLogActualSubmit({
              sets: formSets,
              reps: formReps,
              weight: formWeight,
              modification: formMod,
              pain_noted: newPain,
            })
          }}
          className={cn(
            'flex items-center gap-2 px-3 min-h-[44px] rounded-full font-sans text-sm transition-colors border',
            formPain
              ? 'bg-status-warning/15 border-status-warning/60 text-status-warning'
              : 'border-border-inverse text-text-inverse-secondary hover:border-status-warning/50 hover:text-status-warning hover:bg-status-warning/10'
          )}
          aria-pressed={formPain}
          aria-label={formPain ? 'Discomfort flagged — tap to clear' : 'Flag discomfort'}
        >
          <AlertTriangle size={14} aria-hidden="true" />
          {formPain ? 'Flagged' : 'Discomfort'}
        </button>

        {/* Swap — only usable for library exercises with a known category */}
        {exercise.category ? (
          <button
            onClick={onSwapClick}
            className="flex items-center gap-2 px-3 min-h-[44px] rounded-full font-sans text-sm border border-border-inverse text-text-inverse-secondary hover:border-text-inverse-secondary hover:text-text-inverse hover:bg-white/5 transition-colors"
          >
            <RefreshCw size={14} aria-hidden="true" />
            Swap
          </button>
        ) : null}

        <button
          onClick={() => {
            onToggleNote()
            if (!isNoteOpen) {
              requestAnimationFrame(() => noteRef.current?.focus())
            }
          }}
          className={cn(
            'flex items-center gap-2 px-3 min-h-[44px] rounded-full font-sans text-sm transition-colors border',
            isNoteOpen
              ? 'bg-white/15 border-text-inverse-secondary text-text-inverse'
              : 'border-border-inverse text-text-inverse-secondary hover:border-text-inverse-secondary hover:text-text-inverse hover:bg-white/5'
          )}
        >
          <StickyNote size={14} aria-hidden="true" />
          Note
        </button>
      </div>

      {/* Log weights panel */}
      {isLogOpen && (
        <div className="mt-4 pt-4 border-t border-border-inverse space-y-3">
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-sans text-xs text-text-inverse-secondary uppercase tracking-wide">
              What actually happened?
            </p>
            {targetText && (
              <span className="font-sans text-xs text-text-inverse-secondary tabular-nums shrink-0">
                Plan: {targetText}
              </span>
            )}
          </div>

          {/* Pain flag — at the top so it's quick to reach */}
          <button
            type="button"
            onClick={() => setFormPain(p => !p)}
            className={cn(
              'w-full flex items-center justify-between p-3 rounded-lg border transition-colors min-h-[44px] text-left',
              formPain
                ? 'bg-status-warning/10 border-status-warning/50'
                : 'border-border-inverse hover:bg-white/5'
            )}
          >
            <span className="flex items-center gap-2 font-sans text-sm text-text-inverse-secondary">
              <AlertTriangle
                size={14}
                className={formPain ? 'text-status-warning' : ''}
                aria-hidden="true"
              />
              Flag pain or discomfort
            </span>
            <span
              className={cn(
                'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
                formPain ? 'bg-status-warning border-status-warning' : 'border-border-inverse'
              )}
            >
              {formPain && <Check size={12} className="text-white" aria-hidden="true" />}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-sans text-xs text-text-inverse-secondary block mb-1">Sets</label>
              <input
                type="number"
                value={formSets}
                onChange={e => setFormSets(e.target.value)}
                className="w-full bg-white/10 border border-border-inverse rounded-lg px-3 py-2 font-sans text-sm text-text-inverse text-center min-h-[44px]"
                inputMode="numeric"
              />
            </div>
            <div>
              <label className="font-sans text-xs text-text-inverse-secondary block mb-1">Reps</label>
              <input
                type="number"
                value={formReps}
                onChange={e => setFormReps(e.target.value)}
                className="w-full bg-white/10 border border-border-inverse rounded-lg px-3 py-2 font-sans text-sm text-text-inverse text-center min-h-[44px]"
                inputMode="numeric"
              />
            </div>
            <div>
              <label className="font-sans text-xs text-text-inverse-secondary block mb-1">Weight</label>
              <input
                type="text"
                value={formWeight}
                onChange={e => setFormWeight(e.target.value)}
                placeholder="e.g. 65 lbs"
                className="w-full bg-white/10 border border-border-inverse rounded-lg px-3 py-2 font-sans text-sm text-text-inverse text-center min-h-[44px] placeholder:text-text-inverse-secondary/50"
              />
            </div>
          </div>
          <div>
            <label className="font-sans text-xs text-text-inverse-secondary block mb-1">
              Modification made
            </label>
            <input
              type="text"
              value={formMod}
              onChange={e => setFormMod(e.target.value)}
              placeholder="Optional — anything changed from the plan"
              className="w-full bg-white/10 border border-border-inverse rounded-lg px-3 py-2 font-sans text-sm text-text-inverse min-h-[44px] placeholder:text-text-inverse-secondary/50"
            />
          </div>
          <button
            onClick={handleLogDone}
            className="w-full min-h-[44px] bg-accent-complete text-white font-sans text-sm font-medium rounded-lg transition-opacity hover:opacity-90"
          >
            Save
          </button>
        </div>
      )}

      {/* Note panel */}
      {isNoteOpen && (
        <div className="mt-4 pt-4 border-t border-border-inverse">
          <label className="font-sans text-xs text-text-inverse-secondary uppercase tracking-wide block mb-2">
            Exercise note
          </label>
          <textarea
            ref={noteRef}
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            onBlur={() => onNoteBlur(noteText)}
            placeholder="Quick note for this exercise..."
            rows={3}
            className="w-full bg-white/10 border border-border-inverse rounded-lg px-3 py-2 font-sans text-sm text-text-inverse placeholder:text-text-inverse-secondary/50 resize-none"
            autoFocus
          />
        </div>
      )}
    </div>
  )
}
