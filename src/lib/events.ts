/**
 * events.ts — date and price helpers for public event pages.
 * Decides "upcoming" vs "past" from the event's own dates (not only the
 * status set by an admin), sorts by nearest date, and formats dates and
 * rupiah amounts in Indonesian.
 */
import { site } from '../content/site'
import type { EventRoute, EventWithDetails } from '../types'

/** Today's date in Jakarta as YYYY-MM-DD, comparable with event_date strings. */
export function todayInJakarta(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: site.timeZone }).format(new Date())
}

/** Event dates sorted ascending, as YYYY-MM-DD strings. */
export function sortedDates(event: EventWithDetails): string[] {
  return (event.event_dates ?? []).map((d) => d.event_date).sort()
}

export function firstDate(event: EventWithDetails): string | undefined {
  return sortedDates(event)[0]
}

export function lastDate(event: EventWithDetails): string | undefined {
  const dates = sortedDates(event)
  return dates[dates.length - 1]
}

/** An event is past when an admin marked it past, or its last date is before today. */
export function isPast(event: EventWithDetails, today = todayInJakarta()): boolean {
  if (event.status === 'past') return true
  const last = lastDate(event)
  return last !== undefined && last < today
}

/** Splits published events into upcoming (nearest first) and past (latest first). */
export function splitEvents(events: EventWithDetails[]) {
  const today = todayInJakarta()
  const published = events.filter((e) => e.status === 'open' || e.status === 'past')
  const upcoming = published
    .filter((e) => !isPast(e, today))
    .sort((a, b) => (firstDate(a) ?? '9999').localeCompare(firstDate(b) ?? '9999'))
  const past = published
    .filter((e) => isPast(e, today))
    .sort((a, b) => (lastDate(b) ?? '').localeCompare(lastDate(a) ?? ''))
  return { upcoming, past }
}

/** Parses YYYY-MM-DD as a calendar date (noon UTC, so no timezone shifts the day). */
function toDate(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`)
}

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(site.locale, { timeZone: 'UTC', ...opts })

/** "JAN" style short month for date blocks. */
export function monthShort(iso: string): string {
  return fmt({ month: 'short' }).format(toDate(iso)).replace('.', '').toUpperCase()
}

export function dayOfMonth(iso: string): string {
  return String(toDate(iso).getUTCDate())
}

/** "30 Jan 2027" */
export function formatDate(iso: string): string {
  return fmt({ day: 'numeric', month: 'short', year: 'numeric' }).format(toDate(iso))
}

/** "Sab, 30 Jan 2027" */
export function formatDateLong(iso: string): string {
  return fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(toDate(iso))
}

/** "Nov 2025" */
export function formatMonthYear(iso: string): string {
  return fmt({ month: 'short', year: 'numeric' }).format(toDate(iso))
}

/**
 * Compact range for all of an event's dates:
 * one date "30 Jan 2027"; same month "16–17 Jan 2027" or "26, 27 & 29 Des 2026";
 * otherwise each date in full joined by commas.
 */
export function formatDateRange(event: EventWithDetails): string {
  const dates = sortedDates(event)
  if (dates.length === 0) return ''
  if (dates.length === 1) return formatDate(dates[0])
  const sameMonth = dates.every((d) => d.slice(0, 7) === dates[0].slice(0, 7))
  if (!sameMonth) return dates.map(formatDate).join(', ')
  const days = dates.map((d) => toDate(d).getUTCDate())
  const consecutive = days.every((d, i) => i === 0 || d === days[i - 1] + 1)
  const tail = fmt({ month: 'short', year: 'numeric' }).format(toDate(dates[0]))
  if (consecutive) return `${days[0]}–${days[days.length - 1]} ${tail}`
  const list = days.slice(0, -1).join(', ') + ' & ' + days[days.length - 1]
  return `${list} ${tail}`
}

/** "Rp180.000" */
export function formatRupiah(amount: number): string {
  return 'Rp' + new Intl.NumberFormat(site.locale, { maximumFractionDigits: 0 }).format(amount)
}

/** "Rp180.000" or "Rp190.000–250.000" for a route with a price range. */
export function formatRoutePrice(route: EventRoute): string {
  if (route.price_max != null && route.price_max > route.price) {
    return `${formatRupiah(route.price)}–${new Intl.NumberFormat(site.locale).format(route.price_max)}`
  }
  return formatRupiah(route.price)
}

/** Lowest price across routes, or undefined when the event has no priced route. */
export function minPrice(routes: EventRoute[] | undefined): number | undefined {
  const prices = (routes ?? []).map((r) => r.price).filter((p) => p > 0)
  return prices.length ? Math.min(...prices) : undefined
}

/** Routes grouped by city, cities in the order the admin arranged them. */
export function routesByCity(routes: EventRoute[] | undefined): [string, EventRoute[]][] {
  const map = new Map<string, EventRoute[]>()
  const ordered = [...(routes ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
  for (const r of ordered) {
    const city = r.city || site.otherCity
    if (!map.has(city)) map.set(city, [])
    map.get(city)!.push(r)
  }
  return [...map.entries()]
}

/**
 * Short name for compact rows: "OPEN TRIP KONSER BIGBANG JAKARTA" -> "BIGBANG".
 * Admins type titles as "Open Trip Konser <artist> Jakarta"; anything else is shown as typed.
 */
export function shortTitle(title: string): string {
  const short = title
    .replace(/^\s*open\s+trip\s+(konser\s+)?/i, '')
    .replace(/\s+jakarta\s*$/i, '')
    .trim()
  return short || title
}

/** "11 kota" — how many cities have a pickup point. */
export function cityCount(event: EventWithDetails): number {
  return new Set((event.event_routes ?? []).map((r) => r.city.trim().toLowerCase()).filter(Boolean)).size
}

/** Name for cards: the admin's short artist name, else the title without "Open Trip Konser … Jakarta". */
export function displayName(event: EventWithDetails): string {
  return event.artist_name?.trim() || shortTitle(event.title)
}

export type RegistrationState = 'open' | 'full' | 'closed' | 'past' | 'none'

/** Whether people can still register, and if not, why. */
export function registrationState(event: EventWithDetails, today = todayInJakarta()): RegistrationState {
  if (isPast(event, today)) return 'past'
  if (event.is_full) return 'full'
  if (event.registration_deadline && event.registration_deadline < today) return 'closed'
  if (!event.google_form_url) return 'none'
  return 'open'
}
