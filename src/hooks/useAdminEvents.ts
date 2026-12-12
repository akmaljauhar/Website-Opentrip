/**
 * useAdminEvents — all events (drafts included) for the admin lists, with
 * the actions those lists offer. Failures end up in `error` for the page to show.
 */
import { useCallback, useEffect, useState } from 'react'
import { deleteEvent, fetchAllEvents, setEventStatus } from '../lib/adminData'
import { errorMessage } from '../lib/errors'
import type { EventWithDetails } from '../types'

export function useAdminEvents() {
  const [events, setEvents] = useState<EventWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      setEvents(await fetchAllEvents())
      setError(null)
    } catch (err) {
      setError(errorMessage(err))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let alive = true
    fetchAllEvents()
      .then((data) => alive && setEvents(data))
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  /** Runs an action, then reloads; returns false (and sets `error`) if it failed. */
  const run = useCallback(
    async (action: () => Promise<void>) => {
      try {
        await action()
        await reload()
        return true
      } catch (err) {
        setError(errorMessage(err))
        return false
      }
    },
    [reload]
  )

  const markPast = useCallback((id: string) => run(() => setEventStatus(id, 'past')), [run])
  const remove = useCallback((id: string) => run(() => deleteEvent(id)), [run])

  return { events, loading, error, reload, markPast, remove }
}
