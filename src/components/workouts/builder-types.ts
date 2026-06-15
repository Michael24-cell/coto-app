// UI state types for the workout builder. Not database types — not in app.types.ts.

export interface ExerciseResult {
  id: string
  name: string
  category: string
  default_cue: string | null
}

export interface SubstituteResult {
  id: string
  name: string
  category: string
  equipment_needed: string | null
  default_cue: string | null
}

export interface SubstitutionTarget {
  rowId: string
  exerciseId: string | null
  name: string
  category: string | null
}

export interface BuilderExerciseRow {
  id: string
  type: 'exercise'
  exercise_id: string | null
  name: string
  category: string | null
  sets: number
  reps: number | null
  weight: string
  duration_sec: number | null
  trainer_cue: string
  modifications: string
}

export interface DividerRow {
  id: string
  type: 'divider'
  label: string
}

export type BuilderItem = BuilderExerciseRow | DividerRow

export interface WorkoutTemplate {
  id: string
  title: string
  category: string | null
  trainer_id: string | null
  exercises: TemplateExercise[]
}

export interface TemplateExercise {
  exercise_name: string
  sets: number
  reps: number | null
  weight: string | null
  duration_sec: number | null
  default_cue: string | null
  order_index: number
}

export function makeExerciseRow(
  overrides?: Partial<Omit<BuilderExerciseRow, 'id' | 'type'>>
): BuilderExerciseRow {
  return {
    id: crypto.randomUUID(),
    type: 'exercise',
    exercise_id: null,
    name: '',
    category: null,
    sets: 3,
    reps: 10,
    weight: '',
    duration_sec: null,
    trainer_cue: '',
    modifications: '',
    ...overrides,
  }
}

export function templateExerciseToRow(te: TemplateExercise): BuilderExerciseRow {
  return makeExerciseRow({
    name: te.exercise_name,
    sets: te.sets,
    reps: te.reps,
    weight: te.weight ?? '',
    duration_sec: te.duration_sec,
    trainer_cue: te.default_cue ?? '',
  })
}
