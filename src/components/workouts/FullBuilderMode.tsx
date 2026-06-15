'use client'

import { useState, useEffect, useRef } from 'react'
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
import {
  GripVertical,
  X,
  ChevronDown,
  ChevronUp,
  Minus,
  RefreshCw,
} from 'lucide-react'
import type { BuilderItem, BuilderExerciseRow, DividerRow, WorkoutTemplate, SubstituteResult, SubstitutionTarget } from './builder-types'
import { makeExerciseRow, templateExerciseToRow } from './builder-types'
import { ExerciseAutocomplete } from './ExerciseAutocomplete'
import { SubstitutionPanel } from './SubstitutionPanel'
import { SaveTemplateModal } from './SaveTemplateModal'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const EQUIPMENT_OPTIONS = [
  'Free weights',
  'Machines',
  'Cables',
  'Resistance bands',
  'Bodyweight',
  'Cardio equipment',
  'Full gym access',
]

const SESSION_LENGTH_OPTIONS = [30, 45, 60, 75, 90]
const INTENSITY_OPTIONS = ['Light', 'Moderate', 'Challenging'] as const

const CATEGORY_BADGE: Record<string, string> = {
  strength: 'bg-bg-tertiary text-text-secondary',
  balance: 'bg-accent-complete-bg text-accent-complete',
  core: 'bg-status-warning-bg text-status-warning',
  mobility: 'bg-accent-suggestion-bg text-text-secondary',
  corrective: 'bg-bg-tertiary text-text-secondary',
  recovery: 'bg-accent-complete-bg text-accent-complete',
}

// ─── Sortable exercise row ───────────────────────────────────────────────────

interface ExerciseRowProps {
  item: BuilderExerciseRow
  onUpdate: (id: string, field: keyof BuilderExerciseRow, value: unknown) => void
  onBatchUpdate: (id: string, updates: Partial<BuilderExerciseRow>) => void
  onRemove: (id: string) => void
  registerRef: (id: string, el: HTMLInputElement | null) => void
  onOpenSubstitution: (item: BuilderExerciseRow) => void
}

function SortableFullExerciseRow({ item, onUpdate, onBatchUpdate, onRemove, registerRef, onOpenSubstitution }: ExerciseRowProps) {
  const [modOpen, setModOpen] = useState(false)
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
          onChange={(name, exerciseId, defaultCue, category) => {
            const updates: Partial<BuilderExerciseRow> = {
              name,
              exercise_id: exerciseId,
              category: category ?? null,
            }
            if (defaultCue && !item.trainer_cue) {
              updates.trainer_cue = defaultCue
            }
            onBatchUpdate(item.id, updates)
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

      {/* Coaching cue */}
      <div className="px-10 pb-2">
        <input
          className="w-full px-3 py-2 text-sm font-sans italic text-text-secondary bg-transparent border-b border-border-subtle outline-none focus:border-text-primary transition-colors placeholder:text-text-tertiary"
          placeholder="Add a coaching cue for this exercise…"
          value={item.trainer_cue}
          onChange={e => onUpdate(item.id, 'trainer_cue', e.target.value)}
        />
      </div>

      {/* Modification (expandable) */}
      <div className="px-10 pb-2">
        {modOpen ? (
          <div className="flex items-start gap-2">
            <input
              className="flex-1 px-3 py-2 text-sm font-sans text-text-secondary bg-transparent border-b border-border-subtle outline-none focus:border-text-primary transition-colors placeholder:text-text-tertiary"
              placeholder="Note any modifications…"
              value={item.modifications}
              onChange={e => onUpdate(item.id, 'modifications', e.target.value)}
              autoFocus
            />
            <button
              onClick={() => setModOpen(false)}
              className="min-h-touch flex items-center px-2 text-text-tertiary hover:text-text-secondary transition-colors"
              aria-label="Close modification field"
            >
              <Minus size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setModOpen(true)}
            className="min-h-touch flex items-center text-xs text-text-tertiary hover:text-text-secondary transition-colors"
          >
            + Add modification note
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Sortable divider row ────────────────────────────────────────────────────

interface DividerRowProps {
  item: DividerRow
  onUpdate: (id: string, label: string) => void
  onRemove: (id: string) => void
}

function SortableDividerRow({ item, onUpdate, onRemove }: DividerRowProps) {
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
      className="flex items-center gap-3 py-2"
    >
      <button
        {...attributes}
        {...listeners}
        className="min-h-touch flex items-center justify-center px-1 text-text-tertiary cursor-grab touch-none"
        tabIndex={-1}
        aria-label="Drag to reorder"
      >
        <GripVertical size={14} />
      </button>
      <div className="flex-1 flex items-center gap-2">
        <div className="flex-1 border-t border-border-medium" />
        <input
          className="text-xs font-semibold font-sans text-text-tertiary uppercase tracking-widest bg-transparent border border-border-subtle rounded px-2 py-1 outline-none focus:border-border-strong w-32 text-center"
          value={item.label}
          onChange={e => onUpdate(item.id, e.target.value)}
          placeholder="Section label"
        />
        <div className="flex-1 border-t border-border-medium" />
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="min-h-touch flex items-center justify-center px-2 text-text-tertiary hover:text-status-error transition-colors"
        aria-label="Remove section divider"
      >
        <X size={14} />
      </button>
    </div>
  )
}

// ─── Template card ────────────────────────────────────────────────────────────

interface TemplateCardProps {
  template: WorkoutTemplate
  onSelect: (t: WorkoutTemplate) => void
}

function TemplateCard({ template, onSelect }: TemplateCardProps) {
  const exerciseCount = template.exercises.length
  const badgeClass = CATEGORY_BADGE[template.category ?? ''] ?? 'bg-bg-tertiary text-text-secondary'
  const isCustom = template.trainer_id !== null

  return (
    <button
      onClick={() => onSelect(template)}
      className="flex-shrink-0 w-44 card-secondary text-left hover:border-border-strong transition-colors"
    >
      <div className="flex items-start justify-between gap-1 mb-2">
        <span
          className={cn(
            'text-xs font-semibold font-sans px-2 py-0.5 rounded-full capitalize',
            badgeClass
          )}
        >
          {template.category ?? 'general'}
        </span>
        {isCustom && (
          <span className="text-xs font-semibold font-sans text-text-tertiary bg-bg-tertiary px-2 py-0.5 rounded-full">
            Custom
          </span>
        )}
      </div>
      <p className="text-sm font-medium font-sans text-text-primary leading-tight mb-1">
        {template.title}
      </p>
      <p className="text-xs font-sans text-text-tertiary">
        {exerciseCount} exercise{exerciseCount !== 1 ? 's' : ''}
      </p>
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  clientId: string
  date: string
  onDateChange: (v: string) => void
  sessionFocus: string
  onSessionFocusChange: (v: string) => void
  sessionLengthMin: number | null
  onSessionLengthChange: (v: number | null) => void
  intensity: string
  onIntensityChange: (v: string) => void
  equipmentAvailable: string[]
  onEquipmentChange: (v: string[]) => void
  limitationsToday: string
  onLimitationsChange: (v: string) => void
  trainerNotes: string
  onTrainerNotesChange: (v: string) => void
  items: BuilderItem[]
  onItemsChange: (items: BuilderItem[]) => void
  onSave: () => void
  onSaveAndPrint: () => void
  loading: boolean
  isEdit?: boolean
}

export function FullBuilderMode({
  date,
  onDateChange,
  sessionFocus,
  onSessionFocusChange,
  sessionLengthMin,
  onSessionLengthChange,
  intensity,
  onIntensityChange,
  equipmentAvailable,
  onEquipmentChange,
  limitationsToday,
  onLimitationsChange,
  trainerNotes,
  onTrainerNotesChange,
  items,
  onItemsChange,
  onSave,
  onSaveAndPrint,
  loading,
  isEdit = false,
}: Props) {
  const [paramsOpen, setParamsOpen] = useState(false)
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([])
  const [substitutionTarget, setSubstitutionTarget] = useState<SubstitutionTarget | null>(null)
  const [templateModalOpen, setTemplateModalOpen] = useState(false)
  const inputRefs = useRef<Map<string, HTMLInputElement>>(new Map())

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Fetch templates — GET /api/v1/templates is built in Step 9; graceful empty on 404.
  useEffect(() => {
    fetch('/api/v1/templates')
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(json => {
        const raw: WorkoutTemplate[] = (json.data ?? []).map(
          (t: { id: string; title: string; category: string | null; trainer_id: string | null; exercises: unknown }) => ({
            ...t,
            exercises: Array.isArray(t.exercises) ? t.exercises : [],
          })
        )
        setTemplates(raw)
      })
      .catch(() => setTemplates([]))
  }, [])

  const itemIds = items.map(i => i.id)

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = items.findIndex(i => i.id === active.id)
    const newIdx = items.findIndex(i => i.id === over.id)
    onItemsChange(arrayMove(items, oldIdx, newIdx))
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

  function updateDivider(id: string, label: string) {
    onItemsChange(
      items.map(item => (item.type === 'divider' && item.id === id ? { ...item, label } : item))
    )
  }

  function removeItem(id: string) {
    const idx = items.findIndex(i => i.id === id)
    const removed = items[idx]
    const remaining = items.filter(i => i.id !== id)
    const hasExercises = remaining.some(i => i.type === 'exercise')
    onItemsChange(hasExercises ? remaining : [...remaining, makeExerciseRow()])
    const label = removed.type === 'divider' ? 'Section removed' : 'Exercise removed'
    toast(label, {
      action: {
        label: 'Undo',
        onClick: () => {
          if (hasExercises) {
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
    onItemsChange([...items, newRow])
    requestAnimationFrame(() => inputRefs.current.get(newRow.id)?.focus())
  }

  function addDivider() {
    const divider: DividerRow = {
      id: crypto.randomUUID(),
      type: 'divider',
      label: 'Section',
    }
    onItemsChange([...items, divider])
  }

  function loadTemplate(template: WorkoutTemplate) {
    const sorted = [...template.exercises].sort((a, b) => a.order_index - b.order_index)
    onItemsChange(sorted.map(templateExerciseToRow))
  }

  function toggleEquipment(option: string) {
    onEquipmentChange(
      equipmentAvailable.includes(option)
        ? equipmentAvailable.filter(e => e !== option)
        : [...equipmentAvailable, option]
    )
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
          ? {
              ...item,
              name: result.name,
              exercise_id: result.id,
              category: result.category,
              trainer_cue: item.trainer_cue !== '' ? item.trainer_cue : (result.default_cue ?? ''),
            }
          : item
      )
    )
  }

  async function handleSaveAsTemplate(title: string, category: string) {
    const exercises = items
      .filter((item): item is BuilderExerciseRow => item.type === 'exercise')
      .map((item, idx) => ({
        exercise_name: item.name,
        sets: item.sets,
        reps: item.reps,
        weight: item.weight || null,
        duration_sec: item.duration_sec,
        default_cue: item.trainer_cue || null,
        order_index: idx,
      }))

    const res = await fetch('/api/v1/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, category, exercises }),
    })

    if (!res.ok) {
      toast.error('Failed to save template')
      throw new Error('save failed')
    }

    toast.success(`Template saved — ${title}`)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Section 1 — Session parameters */}
      <div className="card">
        <button
          onClick={() => setParamsOpen(o => !o)}
          className="w-full flex items-center justify-between min-h-touch"
        >
          <span className="font-sans text-base font-semibold text-text-primary">Session details</span>
          {paramsOpen ? <ChevronUp size={16} className="text-text-tertiary" /> : <ChevronDown size={16} className="text-text-tertiary" />}
        </button>

        {paramsOpen && (
          <div className="flex flex-col gap-4 mt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <div className="flex flex-col gap-1 flex-1">
                <label className="input-label">Focus</label>
                <input
                  className="input"
                  placeholder="e.g. Upper body, light day"
                  value={sessionFocus}
                  onChange={e => onSessionFocusChange(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1 sm:w-44">
                <label className="input-label">Date</label>
                <input
                  type="date"
                  className="input"
                  value={date}
                  onChange={e => onDateChange(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <div className="flex flex-col gap-1 flex-1">
                <label className="input-label">Session length</label>
                <select
                  className="input"
                  value={sessionLengthMin ?? ''}
                  onChange={e =>
                    onSessionLengthChange(e.target.value ? parseInt(e.target.value) : null)
                  }
                >
                  <option value="">Select length</option>
                  {SESSION_LENGTH_OPTIONS.map(m => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1 flex-1">
                <label className="input-label">Intensity</label>
                <select
                  className="input"
                  value={intensity}
                  onChange={e => onIntensityChange(e.target.value)}
                >
                  <option value="">Select intensity</option>
                  {INTENSITY_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="input-label">Equipment available today</label>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    onClick={() => toggleEquipment(opt)}
                    className={cn(
                      'px-3 py-2 rounded-full text-sm font-sans font-medium border transition-colors min-h-touch',
                      equipmentAvailable.includes(opt)
                        ? 'bg-text-primary text-text-inverse border-text-primary'
                        : 'bg-bg-secondary text-text-secondary border-border-subtle hover:border-border-strong'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="input-label">Limitations today</label>
              <input
                className="input"
                placeholder="Right knee bothering her today…"
                value={limitationsToday}
                onChange={e => onLimitationsChange(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Section 2 — Template selection */}
      {templates.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-sans text-lg font-semibold text-text-primary">Templates</h2>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {templates.map(t => (
              <TemplateCard key={t.id} template={t} onSelect={loadTemplate} />
            ))}
          </div>
        </div>
      )}

      {/* Section 3 — Exercise list */}
      <div className="flex flex-col gap-3">
        <h2 className="font-sans text-lg font-semibold text-text-primary">Exercises</h2>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {items.map(item =>
                item.type === 'exercise' ? (
                  <SortableFullExerciseRow
                    key={item.id}
                    item={item}
                    onUpdate={updateExercise}
                    onBatchUpdate={batchUpdateExercise}
                    onRemove={removeItem}
                    registerRef={registerRef}
                    onOpenSubstitution={openSubstitution}
                  />
                ) : (
                  <SortableDividerRow
                    key={item.id}
                    item={item}
                    onUpdate={updateDivider}
                    onRemove={removeItem}
                  />
                )
              )}
            </div>
          </SortableContext>
        </DndContext>

        <div className="flex items-center gap-4">
          <button className="btn-ghost flex-1" onClick={addExercise}>
            + Add exercise
          </button>
          <button
            className="font-sans text-xs text-text-tertiary hover:text-text-secondary transition-colors min-h-[44px] px-2 shrink-0"
            onClick={addDivider}
          >
            + Divider
          </button>
        </div>
      </div>

      {/* Section 4 — Trainer notes */}
      <div className="card flex flex-col gap-3">
        <h2 className="font-sans text-base font-semibold text-text-primary">Trainer notes</h2>
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Session context, things to remember — private, not in the client record…"
          value={trainerNotes}
          onChange={e => onTrainerNotesChange(e.target.value)}
        />
      </div>

      {/* Save options */}
      <div className="flex flex-col gap-3 pt-2">
        <button className="btn-primary w-full" onClick={onSave} disabled={loading}>
          {loading ? 'Saving…' : isEdit ? 'Save changes' : 'Save workout'}
        </button>
        <div className="flex items-center justify-center gap-6">
          <button
            className="font-sans text-sm text-text-secondary hover:text-text-primary transition-colors min-h-[44px] px-2"
            onClick={onSaveAndPrint}
            disabled={loading}
          >
            Save &amp; print ↗
          </button>
          <button
            className="font-sans text-sm text-text-secondary hover:text-text-primary transition-colors min-h-[44px] px-2"
            onClick={() => setTemplateModalOpen(true)}
            disabled={loading}
          >
            Save as template
          </button>
        </div>
      </div>

      <SubstitutionPanel
        target={substitutionTarget}
        onSwap={handleSwap}
        onClose={() => setSubstitutionTarget(null)}
      />

      {templateModalOpen && (
        <SaveTemplateModal
          onClose={() => setTemplateModalOpen(false)}
          onSave={handleSaveAsTemplate}
        />
      )}
    </div>
  )
}
