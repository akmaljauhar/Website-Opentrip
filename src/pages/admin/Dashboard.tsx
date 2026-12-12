/**
 * Dashboard (/admin) — counts per status that link to their lists,
 * events that need attention (date passed but still open, missing form
 * or poster), and the most recently edited events.
 */
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { admin } from '../../content/admin'
import EventRow, { eventProblems } from '../../components/admin/EventRow'
import { Card, Notice, PageTitle, btn } from '../../components/admin/ui'
import { fetchAllEvents, setEventStatus } from '../../lib/adminData'
import type { EventStatus, EventWithDetails } from '../../types'

export default function Dashboard() {
  const [events, setEvents] = useState<EventWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setEvents(await fetchAllEvents())
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
    setLoading(false)
  }, [])
  useEffect(() => {
    load()
  }, [load])

  const count = (s: EventStatus) => events.filter((e) => e.status === s).length
  const attention = events.filter((e) => eventProblems(e).length > 0)
  const recent = [...events].sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? '')).slice(0, 5)
  const links: [EventStatus, string][] = [
    ['open', '/admin/events'],
    ['draft', '/admin/events/draft'],
    ['past', '/admin/events/past'],
  ]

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
        title={admin.dashboard.title}
        subtitle={admin.dashboard.subtitle}
        actions={
          <Link to="/admin/events/new" className={`${btn.primary} md:hidden`}>
            <Plus size={18} aria-hidden="true" /> {admin.newEvent}
          </Link>
        }
      />
      {error && (
        <div className="mb-4">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      <ul className="mb-6 grid grid-cols-3 gap-3">
        {links.map(([s, to]) => (
          <li key={s}>
            <Link to={to} className="block rounded-2xl border border-line bg-white p-4 hover:border-primary">
              <span className="block text-3xl font-extrabold text-ink">{loading ? '–' : count(s)}</span>
              <span className="text-sm font-semibold text-muted">{admin.status[s].label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Card title={admin.dashboard.attention} className="mb-6">
        {loading ? (
          <div className="h-20 animate-pulse rounded-xl bg-tint" />
        ) : attention.length === 0 ? (
          <p className="text-sm text-muted">{admin.dashboard.attentionEmpty}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {attention.map((e) => (
              <EventRow key={e.id} event={e} onMarkPast={() => markPast(e.id)} />
            ))}
          </ul>
        )}
      </Card>

      <Card title={admin.dashboard.recent}>
        {loading ? (
          <div className="h-20 animate-pulse rounded-xl bg-tint" />
        ) : (
          <ul className="flex flex-col gap-3">
            {recent.map((e) => (
              <EventRow key={e.id} event={e} compact />
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
