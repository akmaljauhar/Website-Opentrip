/**
 * Dashboard (/admin) — counts per status that link to their lists,
 * events that need attention (date passed but still open, missing form
 * or poster), and the most recently edited events.
 */
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { admin } from '../../content/admin'
import EventRow from '../../components/admin/EventRow'
import { eventProblems } from '../../lib/eventProblems'
import { Card, Notice, PageTitle } from '../../components/admin/ui'
import { btn } from '../../components/admin/styles'
import { useAdminEvents } from '../../hooks/useAdminEvents'
import type { EventStatus } from '../../types'

const RECENT_COUNT = 5
const LIST_PATHS: [EventStatus, string][] = [
  ['open', '/admin/events'],
  ['draft', '/admin/events/draft'],
  ['past', '/admin/events/past'],
]

export default function Dashboard() {
  const { events, loading, error, markPast } = useAdminEvents()

  const count = (s: EventStatus) => events.filter((e) => e.status === s).length
  const attention = events.filter((e) => eventProblems(e).length > 0)
  const recent = [...events]
    .sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))
    .slice(0, RECENT_COUNT)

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
        {LIST_PATHS.map(([s, to]) => (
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
