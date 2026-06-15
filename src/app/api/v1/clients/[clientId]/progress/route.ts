import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

interface Params {
  params: Promise<{ clientId: string }>
}

// Returns the Monday of the ISO week containing `date` as YYYY-MM-DD
function isoWeekStart(date: Date): string {
  const d = new Date(date)
  const day = d.getDay()
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1))
  return d.toISOString().split('T')[0]
}

export async function GET(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId } = await params

  const supabase = await createClient()

  // ─── Assessments ──────────────────────────────────────────────────────────
  const { data: assessments, error: assessmentsError } = await supabase
    .from('assessments')
    .select('sit_to_stand_reps, balance_left_sec, balance_right_sec, pain_level, date')
    .eq('client_id', clientId)
    .eq('trainer_id', trainerId)
    .order('date', { ascending: true })

  if (assessmentsError) {
    return NextResponse.json(
      { error: 'Failed to fetch assessments', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  let assessmentDelta: {
    sit_to_stand_reps: { initial: number; latest: number } | null
    balance_left_sec: { initial: number; latest: number } | null
    balance_right_sec: { initial: number; latest: number } | null
    pain_level: { initial: number; latest: number } | null
  } | null = null

  if ((assessments?.length ?? 0) >= 2) {
    const initial = assessments![0]
    const latest = assessments![assessments!.length - 1]
    assessmentDelta = {
      sit_to_stand_reps:
        initial.sit_to_stand_reps !== null && latest.sit_to_stand_reps !== null
          ? { initial: initial.sit_to_stand_reps, latest: latest.sit_to_stand_reps }
          : null,
      balance_left_sec:
        initial.balance_left_sec !== null && latest.balance_left_sec !== null
          ? { initial: initial.balance_left_sec, latest: latest.balance_left_sec }
          : null,
      balance_right_sec:
        initial.balance_right_sec !== null && latest.balance_right_sec !== null
          ? { initial: initial.balance_right_sec, latest: latest.balance_right_sec }
          : null,
      pain_level:
        initial.pain_level !== null && latest.pain_level !== null
          ? { initial: initial.pain_level, latest: latest.pain_level }
          : null,
    }
  }

  // ─── Session logs ─────────────────────────────────────────────────────────
  const { data: sessionLogs, error: sessionLogsError } = await supabase
    .from('session_logs')
    .select('id, logged_at, completed')
    .eq('client_id', clientId)
    .eq('trainer_id', trainerId)

  if (sessionLogsError) {
    return NextResponse.json(
      { error: 'Failed to fetch sessions', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  const sessionLogIds = sessionLogs?.map(s => s.id) ?? []

  // ─── Strength trends ──────────────────────────────────────────────────────
  type ExerciseLogForProgress = {
    actual_weight: string | null
    created_at: string
    workout_exercises: {
      name: string | null
      exercises: { name: string } | null
    } | null
  }

  let strengthTrends: { exercise: string; first: string; latest: string; sessions: number }[] = []

  if (sessionLogIds.length >= 4) {
    const { data: exerciseLogs } = await supabase
      .from('session_exercise_logs')
      .select('actual_weight, created_at, workout_exercises(name, exercises!workout_exercises_exercise_id_fkey(name))')
      .in('session_log_id', sessionLogIds)
      .not('actual_weight', 'is', null)
      .order('created_at', { ascending: true }) as unknown as {
      data: ExerciseLogForProgress[] | null
    }

    const exerciseWeightMap = new Map<string, string[]>()
    for (const log of exerciseLogs ?? []) {
      if (!log.actual_weight) continue
      const name =
        log.workout_exercises?.exercises?.name ?? log.workout_exercises?.name ?? null
      if (!name) continue
      const arr = exerciseWeightMap.get(name) ?? []
      arr.push(log.actual_weight)
      exerciseWeightMap.set(name, arr)
    }

    strengthTrends = Array.from(exerciseWeightMap.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 3)
      .map(([name, weights]) => ({
        exercise: name,
        first: weights[0],
        latest: weights[weights.length - 1],
        sessions: weights.length,
      }))
  }

  // ─── Attendance ───────────────────────────────────────────────────────────
  const fullSessions = sessionLogs?.filter(s => s.completed === 'full') ?? []

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const thisMonth = fullSessions.filter(
    s => new Date(s.logged_at) >= thirtyDaysAgo
  ).length

  const sixtyDaysAgo = new Date()
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60)
  const lastMonth = fullSessions.filter(s => {
    const d = new Date(s.logged_at)
    return d >= sixtyDaysAgo && d < thirtyDaysAgo
  }).length

  const sessionWeekKeys = new Set(
    fullSessions.map(s => isoWeekStart(new Date(s.logged_at)))
  )
  let streak = 0
  const streakCursor = new Date()
  while (sessionWeekKeys.has(isoWeekStart(streakCursor))) {
    streak++
    streakCursor.setDate(streakCursor.getDate() - 7)
  }

  return NextResponse.json({
    data: {
      assessmentDelta,
      strengthTrends,
      attendance: { thisMonth, lastMonth, streak },
    },
  })
}
