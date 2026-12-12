/**
 * Events (/events) — every upcoming trip as a card, nearest first.
 */
import { usePublicEvents } from '../../hooks/usePublicEvents'
import EventCard from '../../components/public/EventCard'
import PageHeader from '../../components/public/PageHeader'
import { CardSkeleton } from '../../components/public/Skeleton'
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
          <CardSkeleton count={6} />
        ) : upcoming.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-muted">{site.events.empty}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
