/**
 * EventList (/admin/events, /draft, /past) — events of one status,
 * with search, nearest date first (latest first for finished ones),
 * and delete that reports failures.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { admin } from '../../content/admin'
import { DeleteDialog } from '../../components/admin/EventFormParts'
import EventRow from '../../components/admin/EventRow'
import { Notice, PageTitle, btn, inputClass } from '../../components/admin/ui'
import { deleteEvent, fetchAllEvents, setEventStatus } from '../../lib/adminData'
import { firstDate } from '../../lib/events'
import type { EventStatus, EventWithDetails } from '../../types'

export default function EventList({ status }: { status: EventStatus }) {
  const [events, setEvents] = useState<EventWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState<EventWithDetails | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setEvents(await fetchAllEvents())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    setLoading(true)
    load()
  }, [load, status])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return events
      .filter((e) => e.status === status && (!q || e.title.toLowerCase().includes(q)))
      .sort((a, b) => {
        const cmp = (firstDate(a) ?? '9999').localeCompare(firstDate(b) ?? '9999')
        return status === 'past' ? -cmp : cmp
      })
  }, [events, status, query])

  const handleDelete = async () => {
    if (!target) return
    setBusy(true)
    try {
      await deleteEvent(target.id)
      setTarget(null)
      await load()
    } catch (e) {
      setTarget(null)
      setError(e instanceof Error ? e.message : String(e))
    }
    setBusy(false)
  }

  const markPast = async (id: string) => {
    try {
      await setEventStatus(id, 'past')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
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
          Cari event
        </label>
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="event-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari judul event…" className={`${inputClass} pl-10`} />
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
        <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">{admin.list.empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((e) => (
            <EventRow key={e.id} event={e} onDelete={() => setTarget(e)} onMarkPast={() => markPast(e.id)} />
          ))}
        </ul>
      )}

      <DeleteDialog isOpen={!!target} title={target?.title ?? ''} busy={busy} onClose={() => setTarget(null)} onConfirm={handleDelete} />
    </div>
  )
}
