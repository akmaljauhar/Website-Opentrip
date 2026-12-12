/**
 * EventList (/admin/events, /draft, /past) — events of one status,
 * with search, nearest date first (latest first for finished ones),
 * and delete that reports failures.
 */
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { admin } from '../../content/admin'
import DeleteDialog from '../../components/admin/DeleteDialog'
import EventRow from '../../components/admin/EventRow'
import { Notice, PageTitle } from '../../components/admin/ui'
import { btn, inputClass } from '../../components/admin/styles'
import { useAdminEvents } from '../../hooks/useAdminEvents'
import { firstDate } from '../../lib/events'
import type { EventStatus, EventWithDetails } from '../../types'

const NO_DATE = '9999'

export default function EventList({ status }: { status: EventStatus }) {
  const { events, loading, error, markPast, remove } = useAdminEvents()
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState<EventWithDetails | null>(null)
  const [deleting, setDeleting] = useState(false)

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return events
      .filter((e) => e.status === status && (!needle || e.title.toLowerCase().includes(needle)))
      .sort((a, b) => {
        const order = (firstDate(a) ?? NO_DATE).localeCompare(firstDate(b) ?? NO_DATE)
        return status === 'past' ? -order : order
      })
  }, [events, status, query])

  const confirmDelete = async () => {
    if (!target) return
    setDeleting(true)
    await remove(target.id)
    setTarget(null)
    setDeleting(false)
  }

  return (
    <div>
      <PageTitle
        title={admin.list.titles[status]}
        subtitle={admin.list.subtitles[status]}
        actions={
          <Link to="/admin/events/new" className={`${btn.primary} md:hidden`}>
            <Plus size={18} aria-hidden="true" /> {admin.newEvent}
          </Link>
        }
      />

      <div className="relative mb-4">
        <label htmlFor="event-search" className="sr-only">
          {admin.list.search}
        </label>
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          id="event-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={admin.list.searchPlaceholder}
          className={`${inputClass} pl-10`}
        />
      </div>

      {error && (
        <div className="mb-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-tint" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
          {admin.list.empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((e) => (
            <EventRow key={e.id} event={e} onDelete={() => setTarget(e)} onMarkPast={() => markPast(e.id)} />
          ))}
        </ul>
      )}

      <DeleteDialog
        isOpen={!!target}
        title={target?.title ?? ''}
        busy={deleting}
        onClose={() => setTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
