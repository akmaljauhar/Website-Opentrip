/**
 * usePublicEvents — loads every published event once per page load and splits
 * it into upcoming (nearest first) and past (latest first) using the event
 * dates. The request starts as early as possible: index.html preloads it and
 * main.tsx calls loadPublishedEvents() before the first render.
 * Admin pages read all events through lib/adminData.ts.
 */
import { useEffect, useState } from 'react'
import { fetchPublishedEvents } from '../lib/publicApi'
import { splitEvents } from '../lib/events'
import type { EventWithDetails } from '../types'

let cache: Promise<EventWithDetails[]> | null = null

/** Every published event, fetched once and shared by all pages. */
export function loadPublishedEvents(): Promise<EventWithDetails[]> {
  if (!cache) {
    cache = fetchPublishedEvents().catch((err: unknown) => {
      cache = null
      throw err
    })
  }
  return cache
}

/** The published events, plus a loading flag and an error message. */
export function usePublishedEventList() {
  const [events, setEvents] = useState<EventWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    loadPublishedEvents()
      .then((data) => alive && setEvents(data))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  return { events, loading, error }
}

export function usePublicEvents() {
  const { events, loading, error } = usePublishedEventList()
  return { ...splitEvents(events), loading, error }
}
