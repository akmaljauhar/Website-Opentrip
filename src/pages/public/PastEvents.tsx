/**
 * PastEvents (/past-events) — finished trips, latest first, as picture tiles.
 */
import { usePublicEvents } from '../../hooks/usePublicEvents'
import PastEventTile from '../../components/public/PastEventTile'
import PageHeader from '../../components/public/PageHeader'
import { site } from '../../content/site'
import { usePageMeta } from '../../hooks/usePageMeta'

export default function PastEvents() {
  const { past, loading } = usePublicEvents()
  usePageMeta(site.past.title, site.past.intro)
  return (
    <>
      <PageHeader title={site.past.title} intro={site.past.intro} />
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-6 md:px-8">
        {loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-tint" />
            ))}
          </div>
        ) : past.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-muted">{site.past.empty}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            {past.map((e, i) => (
              <PastEventTile key={e.id} event={e} priority={i < 2} sizes="(min-width: 1152px) 360px, (min-width: 768px) 33vw, 50vw" />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
