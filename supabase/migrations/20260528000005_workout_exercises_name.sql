-- Migration 005: Add name column to workout_exercises
-- Stores the exercise name at save time so free-text exercises (exercise_id = null)
-- survive view, edit, and print without relying solely on the exercises library join.
-- Library exercises also store name for resilience (join fallback still works).

ALTER TABLE public.workout_exercises ADD COLUMN IF NOT EXISTS name text;
