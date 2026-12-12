/**
 * adminData — every database and storage operation used by the admin pages.
 * Each Supabase call checks its error and throws a readable Indonesian
 * message (content/admin.ts → errors), so the page can show what went wrong.
 */
import { supabase, storage } from './supabase'
import { EVENT_WITH_DETAILS } from './queries'
import { IMAGE_WIDTHS } from './images'
import { admin } from '../content/admin'
import type { EventStatus, EventWithDetails } from '../types'

const msg = admin.errors

/** Unique-key violation in Postgres (e.g. a slug already in use). */
const UNIQUE_VIOLATION = '23505'

/** Returns the result data, or throws "<what>: <reason>". */
function check<T>(res: { data: T; error: { message: string; code?: string } | null }, what: string): T {
  if (res.error) {
    if (res.error.code === UNIQUE_VIOLATION) throw new Error(`${what}: ${msg.slugInUse}`)
    throw new Error(`${what}: ${res.error.message}`)
  }
  return res.data
}

const now = () => new Date().toISOString()

// ─── Schema probe ───────────────────────────────────────────────────────────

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
      const routes = await supabase.from('event_routes').select('departure_time, is_full, sort_order').limit(1)
      return !routes.error
    })
  }
  return detailsProbe
}

// ─── Events ─────────────────────────────────────────────────────────────────

export async function fetchAllEvents(): Promise<EventWithDetails[]> {
  const res = await supabase.from('events').select(EVENT_WITH_DETAILS).order('created_at', { ascending: false })
  return check(res, msg.loadEvents) as EventWithDetails[]
}

export async function fetchEvent(id: string): Promise<EventWithDetails> {
  const res = await supabase.from('events').select(EVENT_WITH_DETAILS).eq('id', id).single()
  return check(res, msg.loadEvents) as EventWithDetails
}

export async function isSlugTaken(slug: string, exceptId?: string): Promise<boolean> {
  let query = supabase.from('events').select('id').eq('slug', slug)
  if (exceptId) query = query.neq('id', exceptId)
  const rows = check(await query, msg.checkSlug) as { id: string }[]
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

/** A blank pickup point row for the form. */
export const emptyRoute = (): RouteInput => ({
  city: '',
  meeting_point: '',
  price: 0,
  price_max: null,
  departure_time: '',
  is_full: false,
})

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
 * Replaces the rows of a child table for one event.
 * New rows are inserted first and old rows removed after, so a failure
 * never leaves an event without its dates or pickup points.
 */
async function replaceChildRows(
  table: 'event_dates' | 'event_routes',
  eventId: string,
  rows: Record<string, unknown>[],
  label: string
) {
  const old = check(await supabase.from(table).select('id').eq('event_id', eventId), label) as { id: string }[]
  if (rows.length) check(await supabase.from(table).insert(rows), label)
  if (old.length)
    check(
      await supabase
        .from(table)
        .delete()
        .in(
          'id',
          old.map((r) => r.id)
        ),
      label
    )
}

/** Saves an event with its dates and pickup points. */
export async function saveEvent(input: EventInput): Promise<void> {
  const details = await hasDetailsFields()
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
    updated_at: now(),
  }
  if (details) {
    Object.assign(row, {
      artist_name: input.artist_name.trim(),
      registration_deadline: input.registration_deadline || null,
      is_full: input.is_full,
      includes: input.includes.map((item) => item.trim()).filter(Boolean),
      notes: input.notes,
    })
  }

  if (input.isNew) check(await supabase.from('events').insert({ ...row, created_at: now() }), msg.createEvent)
  else check(await supabase.from('events').update(row).eq('id', input.id), msg.saveEvent)

  const dates = [...new Set(input.dates.filter(Boolean))].sort()
  await replaceChildRows(
    'event_dates',
    input.id,
    dates.map((date) => ({ event_id: input.id, event_date: date })),
    msg.saveDates
  )

  const routes = input.routes
    .filter((route) => route.city.trim())
    .map((route, index) => ({
      event_id: input.id,
      city: route.city.trim(),
      meeting_point: route.meeting_point.trim(),
      price: route.price || 0,
      price_max: route.price_max,
      ...(details && { departure_time: route.departure_time.trim(), is_full: route.is_full, sort_order: index }),
    }))
  await replaceChildRows('event_routes', input.id, routes, msg.saveRoutes)
}

export async function setEventStatus(eventId: string, status: EventStatus) {
  check(await supabase.from('events').update({ status, updated_at: now() }).eq('id', eventId), msg.changeStatus)
}

export async function deleteEvent(eventId: string) {
  check(await supabase.from('events').delete().eq('id', eventId), msg.deleteEvent)
  await removeEventFolder(eventId)
}

// ─── Documentation photos ───────────────────────────────────────────────────

export async function addDocumentation(eventId: string, imageUrls: string[], startOrder: number) {
  if (!imageUrls.length) return
  const rows = imageUrls.map((url, index) => ({
    event_id: eventId,
    image_url: url,
    caption: null,
    display_order: startOrder + index,
  }))
  check(await supabase.from('event_documentation').insert(rows), msg.saveDocs)
}

export async function removeDocumentation(docs: { id: string; image_url: string }[]) {
  if (!docs.length) return
  check(
    await supabase
      .from('event_documentation')
      .delete()
      .in(
        'id',
        docs.map((d) => d.id)
      ),
    msg.deleteDocs
  )
  await removeImageFiles(docs.map((d) => d.image_url))
}

// ─── Storage files ──────────────────────────────────────────────────────────

const PUBLIC_PATH_MARK = '/storage/v1/object/public/'
const IMAGE_FOLDERS = ['poster', 'thumbnail', 'banner', 'documentation']
const LARGEST = IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]

/** Storage paths behind an image URL, including its smaller versions. */
function storagePaths(url: string): string[] {
  const mark = url.indexOf(PUBLIC_PATH_MARK)
  let path = url
  if (mark >= 0) path = decodeURIComponent(url.slice(mark + PUBLIC_PATH_MARK.length)).replace(/^[^/]+\//, '')
  else if (url.startsWith('http')) return []
  const variant = path.match(new RegExp(`-w${LARGEST}\\.(webp|jpg)$`))
  if (!variant) return [path]
  const base = path.slice(0, -variant[0].length)
  return IMAGE_WIDTHS.map((width) => `${base}-w${width}.${variant[1]}`)
}

/** Best-effort removal of stored image files (a leftover file is harmless). */
export async function removeImageFiles(urls: (string | null | undefined)[]) {
  const paths = urls.filter((u): u is string => Boolean(u)).flatMap(storagePaths)
  if (paths.length) await storage().remove(paths)
}

/** Removes every stored file in the event's folders. */
async function removeEventFolder(eventId: string) {
  for (const folder of IMAGE_FOLDERS) {
    const { data } = await storage().list(`${eventId}/${folder}`, { limit: 1000 })
    const paths = (data ?? []).map((file) => `${eventId}/${folder}/${file.name}`)
    if (paths.length) await storage().remove(paths)
  }
}

// ─── Site settings ──────────────────────────────────────────────────────────

export async function fetchSettings(): Promise<Record<string, string>> {
  const rows = check(await supabase.from('site_settings').select('key, value'), msg.loadSettings) as {
    key: string
    value: string | null
  }[]
  return Object.fromEntries(rows.map((row) => [row.key, String(row.value ?? '')]))
}

export async function saveSettings(values: Record<string, string>) {
  const rows = Object.entries(values).map(([key, value]) => ({ key, value: value.trim(), updated_at: now() }))
  check(await supabase.from('site_settings').upsert(rows), msg.saveSettings)
}
