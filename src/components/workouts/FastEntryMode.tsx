'use client'

import { useState, useRef } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical, X, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import type { BuilderItem, BuilderExerciseRow, SubstituteResult, SubstitutionTarget } from './builder-types'
import { makeExerciseRow } from './builder-types'
import { ExerciseAutocomplete } from './ExerciseAutocomplete'
import { SubstitutionPanel } from './SubstitutionPanel'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface RowProps {
  item: BuilderExerciseRow
  onUpdate: (id: string, field: keyof BuilderExerciseRow, value: unknown) => void
  onBatchUpdate: (id: string, updates: Partial<BuilderExerciseRow>) => void
  onRemove: (id: string) => void
  registerRef: (id: string, el: HTMLInputElement | null) => void
  onOpenSubstitution: (item: BuilderExerciseRow) => void
}

function SortableExerciseRow({ item, onUpdate, onBatchUpdate, onRemove, registerRef, onOpenSubstitution }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className="bg-bg-primary border border-border-medium rounded-lg"
    >
      {/* Exercise name — full-width top row, primary field */}
      <div className="flex items-center gap-2 px-3 pt-3 pb-3">
        <button
          {...attributes}
          {...listeners}
          className="flex-shrink-0 p-1 text-text-tertiary cursor-grab touch-none min-h-touch flex items-center justify-center"
          tabIndex={-1}
          aria-label="Drag to reorder"
        >
          <GripVertical size={16} />
        </button>
        <ExerciseAutocomplete
          ref={el => registerRef(item.id, el)}
          value={item.name}
          onChange={(name, exerciseId, _cue, category) => {
            onBatchUpdate(item.id, {
              name,
              exercise_id: exerciseId,
              category: category ?? null,
            })
          }}
        />
        <button
          onClick={() => onOpenSubstitution(item)}
          disabled={!item.category}
          className={cn(
            'flex-shrink-0 p-2 transition-colors min-h-touch flex items-center justify-center text-text-tertiary',
            item.category ? 'hover:text-text-secondary' : 'opacity-40'
          )}
          aria-label={item.category ? 'Swap exercise' : 'Select an exercise from the library to enable substitutions'}
          title={!item.category ? 'Select from library to enable substitutions' : undefined}
        >
          <RefreshCw size={16} />
        </button>
        <button
          onClick={() => onRemove(item.id)}
          className="flex-shrink-0 p-2 text-text-tertiary hover:text-status-error transition-colors min-h-touch flex items-center justify-center"
          aria-label="Remove exercise"
        >
          <X size={16} />
        </button>
      </div>

      {/* Sets / Reps / Weight — labeled compact secondary row */}
      <div className="flex items-center gap-4 flex-wrap px-3 py-2 border-t border-border-subtle">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium font-sans text-text-tertiary">Sets</span>
          <input
            type="number"
            className="input w-14 text-center px-1"
            value={item.sets}
            min={1}
            max={20}
            onChange={e => onUpdate(item.id, 'sets', parseInt(e.target.value) || 1)}
            aria-label="Sets"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium font-sans text-text-tertiary">Reps</span>
          <input
            type="number"
            className="input w-14 text-center px-1"
            value={item.reps ?? ''}
            min={1}
            max={200}
            placeholder="—"
            onChange={e =>
              onUpdate(item.id, 'reps', e.target.value ? parseInt(e.target.value) : null)
            }
            aria-label="Reps"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium font-sans text-text-tertiary">Weight</span>
          <input
            className="input w-28 px-2"
            placeholder="e.g. 65lbs"
            value={item.weight}
            onChange={e => onUpdate(item.id, 'weight', e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}

interface Props {
  clientName: string
  date: string
  onDateChange: (v: string) => void
  sessionFocus: string
  onSessionFocusChange: (v: string) => void
  trainerNotes: string
  onTrainerNotesChange: (v: string) => void
  items: BuilderItem[]
  onItemsChange: (items: BuilderItem[]) => void
  onSave: () => void
  onSaveAndPrint: () => void
  loading: boolean
  isEdit?: boolean
}

export function FastEntryMode({
  clientName,
  date,
  onDateChange,
  sessionFocus,
  onSessionFocusChange,
  trainerNotes,
  onTrainerNotesChange,
  items,
  onItemsChange,
  onSave,
  onSaveAndPrint,
  loading,
  isEdit = false,
}: Props) {
  const [notesOpen, setNotesOpen] = useState(false)
  const [substitutionTarget, setSubstitutionTarget] = useState<SubstitutionTarget | null>(null)
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map())

  const exercises = items.filter((item): item is BuilderExerciseRow => item.type === 'exercise')
  const exerciseIds = exercises.map(e => e.id)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = exercises.findIndex(e => e.id === active.id)
    const newIdx = exercises.findIndex(e => e.id === over.id)
    const reorderedExercises = arrayMove(exercises, oldIdx, newIdx)
    // Preserve any dividers from full-builder mode — they are not rendered here
    // but must not be silently dropped from shared state.
    const dividers = items.filter(i => i.type === 'divider')
    onItemsChange([...reorderedExercises, ...dividers])
  }

  function updateExercise(id: string, field: keyof BuilderExerciseRow, value: unknown) {
    onItemsChange(
      items.map(item =>
        item.type === 'exercise' && item.id === id ? { ...item, [field]: value } : item
      )
    )
  }

  function batchUpdateExercise(id: string, updates: Partial<BuilderExerciseRow>) {
    onItemsChange(
      items.map(item =>
        item.type === 'exercise' && item.id === id ? { ...item, ...updates } : item
      )
    )
  }

  function removeExercise(id: string) {
    const idx = exercises.findIndex(e => e.id === id)
    const removed = exercises[idx]
    const remaining = exercises.filter(e => e.id !== id)
    onItemsChange(remaining.length > 0 ? remaining : [makeExerciseRow()])
    toast('Exercise removed', {
      action: {
        label: 'Undo',
        onClick: () => {
          if (remaining.length > 0) {
            const restored = [...remaining]
            restored.splice(idx, 0, removed)
            onItemsChange(restored)
          } else {
            onItemsChange([removed])
          }
        },
      },
    })
  }

  function addExercise() {
    const newRow = makeExerciseRow()
    onItemsChange([...exercises, newRow])
    requestAnimationFrame(() => inputRefs.current.get(newRow.id)?.focus())
  }

  function registerRef(id: string, el: HTMLInputElement | null) {
    if (el) inputRefs.current.set(id, el)
    else inputRefs.current.delete(id)
  }

  function openSubstitution(item: BuilderExerciseRow) {
    setSubstitutionTarget({
      rowId: item.id,
      exerciseId: item.exercise_id,
      name: item.name || 'this exercise',
      category: item.category,
    })
  }

  function handleSwap(rowId: string, result: SubstituteResult) {
    onItemsChange(
      items.map(item =>
        item.type === 'exercise' && item.id === rowId
          ? { ...item, name: result.name, exercise_id: result.id, category: result.category }
          : item
      )
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <input
            type="date"
            className="input sm:w-44"
            value={date}
            onChange={e => onDateChange(e.target.value)}
          />
          <input
            className="input flex-1"
            placeholder="e.g. Upper body, light day"
            value={sessionFocus}
            onChange={e => onSessionFocusChange(e.target.value)}
          />
        </div>
      </div>

      {/* Exercise rows */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={exerciseIds} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {exercises.map(ex => (
              <SortableExerciseRow
                key={ex.id}
                item={ex}
                onUpdate={updateExercise}
                onBatchUpdate={batchUpdateExercise}
                onRemove={removeExercise}
                registerRef={registerRef}
                onOpenSubstitution={openSubstitution}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <button className="btn-ghost w-full" onClick={addExercise}>
        + Add exercise
      </button>

      {/* Trainer notes (collapsible) */}
      <div className="border border-border-subtle rounded-lg overflow-hidden">
        <button
          onClick={() => setNotesOpen(o => !o)}
          className={cn(
            'w-full flex items-center justify-between px-4 py-3 min-h-touch',
            'text-sm font-medium text-text-secondary font-sans',
            'hover:bg-bg-secondary transition-colors'
          )}
        >
          Add notes
          {notesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {notesOpen && (
          <textarea
            className="w-full px-4 py-3 text-sm font-sans text-text-primary bg-bg-primary border-t border-border-subtle resize-none outline-none"
            rows={4}
            placeholder="Session notes, things to remember, client context..."
            value={trainerNotes}
            onChange={e => onTrainerNotesChange(e.target.value)}
          />
        )}
      </div>

      {/* Save */}
      <div className="flex flex-col gap-3">
        <button className="btn-primary w-full" onClick={onSave} disabled={loading}>
          {loading ? 'Saving…' : isEdit ? 'Save changes' : 'Save workout'}
        </button>
        <div className="flex items-center justify-center gap-6 pt-1">
          <button
            className="font-sans text-sm text-text-secondary hover:text-text-primary transition-colors min-h-[44px] px-2"
            onClick={onSaveAndPrint}
            disabled={loading}
          >
            Save &amp; print ↗
          </button>
        </div>
      </div>

      <SubstitutionPanel
        target={substitutionTarget}
        onSwap={handleSwap}
        onClose={() => setSubstitutionTarget(null)}
      />
    </div>
  )
}
