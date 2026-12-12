/**
 * adminData — data operations used by the admin pages.
 * Every Supabase call here checks its error and throws a readable
 * Indonesian message, so the UI can show what went wrong.
 */
import { supabase } from './supabase'
import type { EventStatus, EventWithDetails } from '../types'

/** Throws a readable error when a Supabase result has one. */
function check<T>(res: { data: T; error: { message: string; code?: string } | null }, what: string): T {
  if (res.error) {
    if (res.error.code === '23505') throw new Error(`${what}: alamat link sudah dipakai event lain.`)
    throw new Error(`${what}: ${res.error.message}`)
  }
  return res.data
}

let detailsProbe: Promise<boolean> | null = null
/**
 * True when migration 005 has been run (the extra event fields exist).
 * Until then the admin hides those fields and never sends them.
 */
export function hasDetailsFields(): Promise<boolean> {
  if (!detailsProbe) {
    detailsProbe = Promise.resolve(
      supabase.from('events').select('artist_name, includes, notes, is_full, registration_deadline').limit(1)
    ).then(async ({ error }) => {
      if (error) return false
      const r = await supabase.from('event_routes').select('departure_time, is_full, sort_order').limit(1)
      return !r.error
    })
  }
  return detailsProbe
}

export async function fetchAllEvents(): Promise<EventWithDetails[]> {
  const res = await supabase
    .from('events')
    .select('*, event_dates(*), event_routes(*), event_documentation(*)')
    .order('created_at', { ascending: false })
  return check(res, 'Gagal memuat event') as EventWithDetails[]
}

export async function fetchEvent(id: string): Promise<EventWithDetails> {
  const res = await supabase
    .from('events')
    .select('*, event_dates(*), event_routes(*), event_documentation(*)')
    .eq('id', id)
    .single()
  return check(res, 'Gagal memuat event') as EventWithDetails
}

export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  let q = supabase.from('events').select('id').eq('slug', slug)
  if (exceptId) q = q.neq('id', exceptId)
  const rows = check(await q, 'Gagal mengecek alamat link') as { id: string }[]
  return rows.length > 0
}

export interface RouteInput {
  city: string
  meeting_point: string
  price: number
  price_max: number | null
  departure_time: string
  is_full: boolean
}

export interface EventInput {
  id: string
  isNew: boolean
  title: string
  slug: string
  description: string
  event_location: string
  status: EventStatus
  poster_url: string | null
  thumbnail_url: string | null
  google_form_url: string | null
  artist_name: string
  registration_deadline: string | null
  is_full: boolean
  includes: string[]
  notes: string
  dates: string[]
  routes: RouteInput[]
}

/**
 * Saves an event with its dates and routes.
 * Old dates/routes are removed only AFTER the new ones are stored, so a
 * failure never leaves an event without its pickup points.
 */
export async function saveEvent(input: EventInput): Promise<void> {
  const details = await hasDetailsFields()
  const now = new Date().toISOString()
  const row: Record<string, unknown> = {
    id: input.id,
    title: input.title.trim(),
    slug: input.slug,
    description: input.description,
    event_location: input.event_location.trim(),
    status: input.status,
    poster_url: input.poster_url,
    thumbnail_url: input.thumbnail_url,
    google_form_url: input.google_form_url?.trim() || null,
    updated_at: now,
  }
  if (details) {
    Object.assign(row, {
      artist_name: input.artist_name.trim(),
      registration_deadline: input.registration_deadline || null,
      is_full: input.is_full,
      includes: input.includes.map((s) => s.trim()).filter(Boolean),
      notes: input.notes,
    })
  }

  if (input.isNew) {
    check(await supabase.from('events').insert({ ...row, created_at: now }), 'Gagal membuat event')
  } else {
    check(await supabase.from('events').update(row).eq('id', input.id), 'Gagal menyimpan event')
  }

  // Dates: insert new set, then remove the previous rows.
  const oldDates = check(
    await supabase.from('event_dates').select('id').eq('event_id', input.id),
    'Gagal membaca tanggal lama'
  ) as { id: string }[]
  const dates = [...new Set(input.dates.filter(Boolean))].sort()
  if (dates.length) {
    check(
      await supabase.from('event_dates').insert(dates.map((d) => ({ event_id: input.id, event_date: d }))),
      'Gagal menyimpan tanggal'
    )
  }
  if (oldDates.length) {
    check(
      await supabase.from('event_dates').delete().in('id', oldDates.map((d) => d.id)),
      'Gagal menghapus tanggal lama'
    )
  }

  // Routes: same approach.
  const oldRoutes = check(
    await supabase.from('event_routes').select('id').eq('event_id', input.id),
    'Gagal membaca rute lama'
  ) as { id: string }[]
  const routes = input.routes
    .filter((r) => r.city.trim())
    .map((r, i) => {
      const base: Record<string, unknown> = {
        event_id: input.id,
        city: r.city.trim(),
        meeting_point: r.meeting_point.trim(),
        price: r.price || 0,
        price_max: r.price_max,
      }
      if (details) Object.assign(base, { departure_time: r.departure_time.trim(), is_full: r.is_full, sort_order: i })
      return base
    })
  if (routes.length) {
    check(await supabase.from('event_routes').insert(routes), 'Gagal menyimpan rute')
  }
  if (oldRoutes.length) {
    check(
      await supabase.from('event_routes').delete().in('id', oldRoutes.map((r) => r.id)),
      'Gagal menghapus rute lama'
    )
  }
}

export async function addDocumentation(eventId: string, urls: { url: string; caption: string }[], startOrder: number) {
  if (!urls.length) return
  check(
    await supabase.from('event_documentation').insert(
      urls.map((u, i) => ({ event_id: eventId, image_url: u.url, caption: u.caption, display_order: startOrder + i }))
    ),
    'Gagal menyimpan foto dokumentasi'
  )
}

export async function removeDocumentation(docs: { id: string; image_url: string }[]) {
  if (!docs.length) return
  check(
    await supabase.from('event_documentation').delete().in('id', docs.map((d) => d.id)),
    'Gagal menghapus foto dokumentasi'
  )
  await removeImageFiles(docs.map((d) => d.image_url))
}

const PUBLIC_MARK = '/storage/v1/object/public/events/'

/** Storage paths for an image URL, including its -w480/-w800 versions. */
function storagePaths(url: string): string[] {
  const i = url.indexOf(PUBLIC_MARK)
  const path = i >= 0 ? decodeURIComponent(url.slice(i + PUBLIC_MARK.length)) : url.startsWith('http') ? '' : url
  if (!path) return []
  const m = path.match(/-w1200\.(webp|jpg)$/)
  if (!m) return [path]
  const base = path.slice(0, -m[0].length)
  return [480, 800, 1200].map((w) => `${base}-w${w}.${m[1]}`)
}

/** Best-effort removal of stored image files (a leftover file is harmless). */
export async function removeImageFiles(urls: (string | null | undefined)[]) {
  const paths = urls.filter(Boolean).flatMap((u) => storagePaths(u!))
  if (paths.length) await supabase.storage.from('events').remove(paths)
}

/** Removes every stored file under the event's folder. */
async function removeEventFolder(eventId: string) {
  for (const folder of ['poster', 'thumbnail', 'banner', 'documentation']) {
    const { data } = await supabase.storage.from('events').list(`${eventId}/${folder}`, { limit: 1000 })
    const paths = (data ?? []).map((f) => `${eventId}/${folder}/${f.name}`)
    if (paths.length) await supabase.storage.from('events').remove(paths)
  }
}

export async function deleteEvent(eventId: string) {
  check(await supabase.from('events').delete().eq('id', eventId), 'Gagal menghapus event')
  await removeEventFolder(eventId)
}

export async function setEventStatus(eventId: string, status: EventStatus) {
  check(
    await supabase.from('events').update({ status, updated_at: new Date().toISOString() }).eq('id', eventId),
    'Gagal mengubah status'
  )
}

export async function saveSettings(rows: Record<string, string>) {
  const now = new Date().toISOString()
  check(
    await supabase
      .from('site_settings')
      .upsert(Object.entries(rows).map(([key, value]) => ({ key, value: value.trim(), updated_at: now }))),
    'Gagal menyimpan pengaturan'
  )
}
