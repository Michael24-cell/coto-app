'use client'

import { useEffect, useCallback, useState, useMemo } from 'react'
import { getPendingLogs, clearSyncedLog } from '@/lib/offline'
import { createClient } from '@/lib/supabase/client'

export function useOfflineSync() {
  const [pendingCount, setPendingCount] = useState(0)
  const [syncing, setSyncing] = useState(false)

  // createBrowserClient is not a singleton — memoize to keep a stable reference
  // so syncPendingLogs (and the online event listener) are not recreated every render
  const supabase = useMemo(() => createClient(), [])

  const syncPendingLogs = useCallback(async () => {
    const pending = await getPendingLogs()
    if (pending.length === 0) return

    setSyncing(true)
    setPendingCount(pending.length)

    for (const log of pending) {
      try {
        const { error } = await supabase
          .from('session_exercise_logs')
          .upsert({
            id: log.serverId,           // UUID for PostgreSQL — not the composite IndexedDB key
            session_log_id: log.session_log_id,
            workout_exercise_id: log.workout_exercise_id,
            actual_sets: log.actual_sets,
            actual_reps: log.actual_reps,
            actual_weight: log.actual_weight,
            modification_made: log.modification_made,
            pain_noted: log.pain_noted,
            synced_at: new Date().toISOString(),
            created_at: log.created_at,
          })

        if (!error) {
          await clearSyncedLog(log.id)  // remove by local composite key
          setPendingCount(prev => Math.max(0, prev - 1))
        }
      } catch {
        // Leave in IndexedDB for next sync attempt — trainer never sees a failure
      }
    }

    setSyncing(false)
  }, [supabase])

  // Initialize count from IndexedDB on mount so the offline indicator shows immediately,
  // even if the device is offline and syncPendingLogs never runs
  useEffect(() => {
    getPendingLogs().then(logs => setPendingCount(logs.length))
  }, [])

  useEffect(() => {
    // Pass syncPendingLogs as a callback — direct call is blocked by react-hooks/set-state-in-effect
    const t = navigator.onLine ? setTimeout(syncPendingLogs, 0) : undefined
    window.addEventListener('online', syncPendingLogs)
    return () => {
      if (t !== undefined) clearTimeout(t)
      window.removeEventListener('online', syncPendingLogs)
    }
  }, [syncPendingLogs])

  return { pendingCount, syncing }
}
