/**
 * usePublicEvent — one published event (with dates, pickup points and photos)
 * by the slug in the URL. It reuses the list every public page shares, so
 * opening an event from the home page needs no new request.
 */
import { useParams } from 'react-router-dom'
import { usePublishedEventList } from './usePublicEvents'

export function usePublicEvent() {
  const { slug = '' } = useParams<{ slug: string }>()
  const { events, loading, error } = usePublishedEventList()
  const event = events.find((e) => e.slug === slug) ?? null
  return { event, loading, error }
}
