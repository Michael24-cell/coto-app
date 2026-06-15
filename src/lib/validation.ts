import { z } from 'zod'

export const QuickAddClientSchema = z.object({
  name: z.string().min(1).max(100),
  goals: z.array(z.object({
    text: z.string().min(1),
    primary: z.boolean().default(false),
  })).optional().default([]),
  limitations: z.array(z.object({
    text: z.string().min(1),
  })).optional().default([]),
})

export const FullClientSchema = z.object({
  name: z.string().min(1).max(100),
  age_range: z.string().optional(),
  goals: z.array(z.object({
    text: z.string(),
    primary: z.boolean().default(false),
  })).optional().default([]),
  fitness_level: z.string().optional(),
  training_frequency: z.string().optional(),
  equipment_preferences: z.array(z.string()).optional().default([]),
  liked_exercises: z.array(z.string()).optional().default([]),
  disliked_exercises: z.array(z.string()).optional().default([]),
  limitations: z.array(z.object({
    text: z.string(),
  })).optional().default([]),
  pain_notes: z.string().optional(),
  medical_flags: z.array(z.object({
    condition: z.string(),
    note: z.string().optional(),
  })).optional().default([]),
  medications: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  parq_on_file: z.boolean().optional().default(false),
  parq_date: z.string().optional(),
  waiver_on_file: z.boolean().optional().default(false),
  waiver_date: z.string().optional(),
  trainer_notes: z.string().optional(),
})

export const AssessmentSchema = z.object({
  date: z.string().min(1),
  sit_to_stand_reps: z.number().int().min(0).optional(),
  balance_left_sec: z.number().int().min(0).optional(),
  balance_right_sec: z.number().int().min(0).optional(),
  grip_strength: z.string().optional(),
  pain_level: z.number().int().min(0).max(10).optional(),
  rom_notes: z.string().optional(),
  trainer_notes: z.string().optional(),
})

export const TrainerProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  business_name: z.string().max(100).optional(),
  logo_url: z.string().url().optional(),
  default_warmup: z.array(z.any()).optional(),
  default_cooldown: z.array(z.any()).optional(),
  preferred_cues: z.record(z.string(), z.string()).optional(),
})

// ─── Increment 2 schemas ───────────────────────────────────────────────────

export const WorkoutExerciseSchema = z.object({
  exercise_id: z.string().uuid().optional(),
  name: z.string().min(1),
  sets: z.number().int().min(1).max(20).optional(),
  reps: z.number().int().min(1).max(100).optional(),
  weight: z.string().max(50).optional(),
  duration_sec: z.number().int().min(0).optional(),
  trainer_cue: z.string().max(500).optional(),
  modifications: z.string().max(500).optional(),
  order_index: z.number().int().min(0),
})

export const CreateWorkoutSchema = z.object({
  entry_mode: z.enum(['fast', 'full']),
  date: z.string().min(1),
  session_focus: z.string().max(200).optional(),
  session_length_min: z.number().int().optional(),
  intensity: z.enum(['Light', 'Moderate', 'Challenging']).optional(),
  equipment_available: z.array(z.string()).optional().default([]),
  limitations_today: z.string().max(500).optional(),
  trainer_notes: z.string().optional(),
  program_id: z.string().uuid().optional(),
  exercises: z.array(WorkoutExerciseSchema).min(1),
})

export const SaveTemplateSchema = z.object({
  title: z.string().min(1).max(100),
  category: z.string().min(1),
  exercises: z.array(WorkoutExerciseSchema),
})

export const UpdateWorkoutSchema = z.object({
  date: z.string().min(1).optional(),
  session_focus: z.string().max(200).optional(),
  session_length_min: z.number().int().optional(),
  intensity: z.enum(['Light', 'Moderate', 'Challenging']).optional(),
  equipment_available: z.array(z.string()).optional(),
  limitations_today: z.string().max(500).optional(),
  trainer_notes: z.string().optional(),
  exercises: z.array(WorkoutExerciseSchema).min(1),
})

export const ExerciseSearchSchema = z.object({
  q: z.string().min(1).max(100),
})

// ─── Increment 3 schemas ───────────────────────────────────────────────────

// id is not in the Step 10 brief — added per Step 3 implementation decision:
// client pre-assigns a provisional UUID so offline exercise logs can be linked
// to the session_log row once it is created on End Session.
export const CreateSessionSchema = z.object({
  id: z.string().uuid().optional(),
  workout_id: z.string().uuid(),
  client_id: z.string().uuid(),
  completed: z.enum(['full', 'partial', 'skipped']),
  logged_at: z.string().datetime().optional(),
})

// String fields and energy_level use .nullable() in addition to .optional().
// SessionNotesForm sends null (not omission) for cleared fields.
// z.string().optional() alone rejects null and would fail validation.
export const UpdateSessionNotesSchema = z.object({
  completed: z.enum(['full', 'partial', 'skipped']).optional(),
  energy_level: z.number().int().min(1).max(5).nullable().optional(),
  pain_notes: z.string().nullable().optional(),
  went_well: z.string().nullable().optional(),
  avoid_next: z.string().nullable().optional(),
  mobility_observations: z.string().nullable().optional(),
  next_focus: z.string().nullable().optional(),
})

export const SyncExerciseLogsSchema = z.object({
  logs: z.array(z.object({
    id: z.string().uuid(),
    session_log_id: z.string().uuid(),
    workout_exercise_id: z.string().uuid().nullable(),
    actual_sets: z.number().int().optional().nullable(),
    actual_reps: z.number().int().optional().nullable(),
    actual_weight: z.string().optional().nullable(),
    modification_made: z.string().optional().nullable(),
    pain_noted: z.boolean().default(false),
    created_at: z.string().datetime(),
  }))
})
