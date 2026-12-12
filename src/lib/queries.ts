/**
 * queries.ts — names shared by every Supabase read, and the URLs of the two
 * reads the public site makes. No browser or Vite code here: vite.config.ts
 * imports this file to preload the same URLs in index.html.
 */

/** Storage bucket that holds every uploaded image. */
export const STORAGE_BUCKET = 'events'

/** An event with its dates, pickup points and documentation photos. */
export const EVENT_WITH_DETAILS = '*, event_dates(*), event_routes(*), event_documentation(*)'

/** Statuses visitors may see (drafts stay hidden). */
export const PUBLIC_STATUSES = ['open', 'past'] as const

/**
 * REST URL (PostgREST) for a public read. The anon key goes in the URL, not a
 * header, so index.html can preload the exact same request before the app runs.
 */
function restUrl(baseUrl: string, anonKey: string, table: string, query: Record<string, string>): string {
  const params = new URLSearchParams({ ...query, apikey: anonKey })
  return `${baseUrl}/rest/v1/${table}?${params}`
}

/** Every published event with its details. */
export function publishedEventsUrl(baseUrl: string, anonKey: string): string {
  return restUrl(baseUrl, anonKey, 'events', {
    select: EVENT_WITH_DETAILS.replace(/\s/g, ''),
    status: `in.(${PUBLIC_STATUSES.join(',')})`,
  })
}

/** Admin-editable settings (logo, contact, social links). */
export function siteSettingsUrl(baseUrl: string, anonKey: string): string {
  return restUrl(baseUrl, anonKey, 'site_settings', { select: 'key,value' })
}
