/**
 * usePublicEvent — loads one published event (with dates, pickup points and
 * photos) by the slug in the URL.
 */
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase, EVENT_WITH_DETAILS, PUBLIC_STATUSES } from '../lib/supabase'
import type { EventWithDetails } from '../types'

interface Result {
  slug: string
  event: EventWithDetails | null
  error: string | null
}

export function usePublicEvent() {
  const { slug = '' } = useParams<{ slug: string }>()
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let alive = true
    Promise.resolve(
      supabase.from('events').select(EVENT_WITH_DETAILS).eq('slug', slug).in('status', PUBLIC_STATUSES).single()
    ).then(({ data, error }) => {
      if (alive) setResult({ slug, event: (data as EventWithDetails) ?? null, error: error?.message ?? null })
    })
    return () => {
      alive = false
    }
  }, [slug])

  // A result for another slug means the new one is still loading.
  const current = result?.slug === slug ? result : null
  return { event: current?.event ?? null, loading: !current, error: current?.error ?? null }
}
