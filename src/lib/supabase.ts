/**
 * supabase.ts — the single Supabase client and the names shared by every query:
 * the storage bucket and the select string for an event with its details.
 */
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
if (!url || !anonKey) throw new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set (see .env).')

export const supabase = createClient(url, anonKey)

/** Storage bucket that holds every uploaded image. */
export const STORAGE_BUCKET = 'events'

/** An event with its dates, pickup points and documentation photos. */
export const EVENT_WITH_DETAILS = '*, event_dates(*), event_routes(*), event_documentation(*)'

/** Statuses visitors may see (drafts stay hidden). */
export const PUBLIC_STATUSES = ['open', 'past'] as const

export function storage() {
  return supabase.storage.from(STORAGE_BUCKET)
}

/** Full public URL for a stored image; full URLs are returned unchanged. */
export function publicImageUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return storage().getPublicUrl(path).data.publicUrl
}
