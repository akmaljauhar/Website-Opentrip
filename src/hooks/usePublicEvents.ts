/**
 * usePublicEvents — loads every published event once and splits it into
 * upcoming (nearest first) and past (latest first) using the event dates.
 * Admin pages keep using useEvents, which filters by status only.
 */
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { splitEvents } from '../lib/events'
import type { EventWithDetails } from '../types'

let cache: Promise<EventWithDetails[]> | null = null

function loadPublished(): Promise<EventWithDetails[]> {
  if (!cache) {
    cache = Promise.resolve(
      supabase
        .from('events')
        .select('*, event_dates(*), event_routes(*), event_documentation(*)')
        .in('status', ['open', 'past'])
    ).then(({ data, error }) => {
      if (error) {
        cache = null
        throw error
      }
      return (data ?? []) as EventWithDetails[]
    })
  }
  return cache
}

export function usePublicEvents() {
  const [events, setEvents] = useState<EventWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    loadPublished()
      .then((data) => alive && setEvents(data))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  return { ...splitEvents(events), loading, error }
}
