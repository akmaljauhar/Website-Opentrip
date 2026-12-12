/**
 * EventRow — one event in the admin lists: card image, title, dates,
 * pickup count, starting price, status, and warnings (date passed,
 * missing form or poster). Actions are real buttons/links with names.
 */
import { Link } from 'react-router-dom'
import { Calendar, MapPin, ExternalLink } from 'lucide-react'
import EventImage from '../public/EventImage'
import { admin } from '../../content/admin'
import { formatDateRange, formatRupiah, isPast, minPrice } from '../../lib/events'
import { Badge, btn } from './ui'
import type { EventWithDetails } from '../../types'

/** What is missing before an event can be shown properly. */
export function eventProblems(e: EventWithDetails): string[] {
  const out: string[] = []
  if (e.status === 'open' && isPast(e)) out.push(admin.datePassed)
  if (e.status === 'open') {
    if (!e.google_form_url) out.push('Belum ada link Google Form')
    if (!e.poster_url) out.push('Belum ada poster')
    if (!e.event_dates?.length) out.push('Belum ada tanggal')
    if (!e.event_routes?.length) out.push('Belum ada titik jemput')
  }
  return out
}

interface Props {
  event: EventWithDetails
  onDelete?: () => void
  onMarkPast?: () => void
  compact?: boolean
}

export default function EventRow({ event: e, onDelete, onMarkPast, compact }: Props) {
  const problems = eventProblems(e)
  const from = minPrice(e.event_routes)
  const publicPath = `/${e.status === 'past' ? 'past-events' : 'events'}/${e.slug}`
  const passed = e.status === 'open' && isPast(e)

  return (
    <li className="flex gap-3 rounded-2xl border border-line bg-white p-3 sm:gap-4">
      <EventImage path={e.thumbnail_url || e.poster_url} alt="" ratio="3 / 2" sizes="128px" className="w-24 shrink-0 self-start rounded-xl sm:w-32" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={e.status}>{admin.status[e.status].label}</Badge>
          {problems.map((p) => (
            <Badge key={p} tone="warn">
              {p}
            </Badge>
          ))}
        </div>
        <h3 className="mt-1 break-words text-[15px] font-extrabold leading-snug text-ink">
          <Link to={`/admin/events/edit/${e.id}`} className="hover:text-primary">
            {e.title}
          </Link>
        </h3>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1">
            <Calendar size={14} aria-hidden="true" /> {e.event_dates?.length ? formatDateRange(e) : 'Tanpa tanggal'}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin size={14} aria-hidden="true" /> {e.event_routes?.length ?? 0} titik jemput
            {from ? ` · mulai ${formatRupiah(from)}` : ''}
          </span>
        </p>
        {!compact && (
          <div className="mt-2 flex flex-wrap gap-1">
            <Link to={`/admin/events/edit/${e.id}`} className={`${btn.secondary} min-h-10 px-3`} aria-label={`${admin.list.edit} ${e.title}`}>
              {admin.list.edit}
            </Link>
            <Link to={`/admin/events/new?from=${e.id}`} className={`${btn.ghost} min-h-10 px-3`} aria-label={`${admin.list.duplicate} ${e.title}`}>
              {admin.list.duplicate}
            </Link>
            {e.status !== 'draft' && (
              <Link to={publicPath} target="_blank" className={`${btn.ghost} min-h-10 px-3`} aria-label={`${admin.list.view} ${e.title} di situs`}>
                {admin.list.view} <ExternalLink size={14} aria-hidden="true" />
              </Link>
            )}
            {passed && onMarkPast && (
              <button type="button" onClick={onMarkPast} className={`${btn.ghost} min-h-10 px-3`}>
                {admin.dashboard.markPast}
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={onDelete} className={`${btn.dangerGhost} min-h-10 px-3`} aria-label={`${admin.list.delete} ${e.title}`}>
                {admin.list.delete}
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
