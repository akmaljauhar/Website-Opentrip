/** eventProblems — what still needs fixing before an open event looks right on the site. */
import { admin } from '../content/admin'
import { isPast } from './events'
import type { EventWithDetails } from '../types'

/** Labels for each problem, empty when the event is fine. */
export function eventProblems(e: EventWithDetails): string[] {
  const out: string[] = []
  if (e.status === 'open' && isPast(e)) out.push(admin.datePassed)
  if (e.status === 'open') {
    if (!e.google_form_url) out.push(admin.problems.noForm)
    if (!e.poster_url) out.push(admin.problems.noPoster)
    if (!e.event_dates?.length) out.push(admin.problems.noDates)
    if (!e.event_routes?.length) out.push(admin.problems.noRoutes)
  }
  return out
}
