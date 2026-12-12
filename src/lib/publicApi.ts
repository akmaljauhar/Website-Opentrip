/**
 * publicApi — how the public site reads Supabase: plain fetch calls to the
 * REST API, without the Supabase library. That keeps the library (and
 * everything admin needs) out of the code visitors download. Admin pages
 * read and write through lib/supabase.ts instead.
 */
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './env'
import { STORAGE_BUCKET, publishedEventsUrl, siteSettingsUrl } from './queries'
import type { EventWithDetails } from '../types'

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Supabase ${res.status}`)
  return (await res.json()) as T
}

/** Every published event (open and past) with its details. */
export function fetchPublishedEvents(): Promise<EventWithDetails[]> {
  return getJson(publishedEventsUrl(SUPABASE_URL, SUPABASE_ANON_KEY))
}

/** Rows of the site_settings table. */
export function fetchSiteSettingRows(): Promise<{ key: string; value: string | null }[]> {
  return getJson(siteSettingsUrl(SUPABASE_URL, SUPABASE_ANON_KEY))
}

/** Full public URL for a stored image; full URLs are returned unchanged. */
export function publicImageUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path.replace(/^\/+/, '')}`
}
