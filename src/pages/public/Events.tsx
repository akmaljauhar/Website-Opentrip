/**
 * Events (/events) — every upcoming trip as a ticket row, nearest first.
 */
import { usePublicEvents } from '../../hooks/usePublicEvents'
import EventTicket from '../../components/public/EventTicket'
import PageHeader from '../../components/public/PageHeader'
import { TicketSkeleton } from '../../components/public/Skeleton'
import { site } from '../../content/site'
import { usePageMeta } from '../../hooks/usePageMeta'

export default function Events() {
  const { upcoming, loading } = usePublicEvents()
  usePageMeta(site.events.title, site.events.intro)
  return (
    <>
      <PageHeader title={site.events.title} intro={site.events.intro} />
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-6 md:px-8">
        <h2 className="sr-only">{site.events.title}</h2>
        {loading ? (
          <TicketSkeleton count={5} />
        ) : upcoming.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-muted">{site.events.empty}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            {upcoming.map((e) => (
              <EventTicket key={e.id} event={e} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
