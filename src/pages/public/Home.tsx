/**
 * Home — headline, the nearest trip as a featured ticket, the next trips
 * as ticket rows, how to join, and a few past trips.
 * Upcoming/past is decided by event dates (lib/events.ts).
 */
import { Link } from 'react-router-dom'
import { usePublicEvents } from '../../hooks/usePublicEvents'
import FeaturedEvent from '../../components/public/FeaturedEvent'
import EventCard from '../../components/public/EventCard'
import PastEventTile from '../../components/public/PastEventTile'
import HowToJoin from '../../components/public/HowToJoin'
import { BlockSkeleton, CardSkeleton } from '../../components/public/Skeleton'
import { site } from '../../content/site'
import { usePageMeta } from '../../hooks/usePageMeta'

const NEXT_COUNT = 3
const PAST_COUNT = 4

export default function Home() {
  const { upcoming, past, loading } = usePublicEvents()
  usePageMeta()
  const [nearest, ...rest] = upcoming
  const next = rest.slice(0, NEXT_COUNT)

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8">
      <section className="pb-2 pt-6 md:pt-11">
        <h1 className="max-w-3xl text-[30px] font-extrabold leading-[1.15] text-primary md:text-[52px] md:leading-[1.1]">
          {site.home.title}
        </h1>
        <p className="mt-2.5 text-base text-muted md:text-lg">{site.home.intro}</p>
      </section>

      <section aria-labelledby="upcoming" className="py-5 md:py-8">
        <h2 id="upcoming" className="sr-only">
          {site.home.upcomingHeading}
        </h2>
        {loading ? (
          <div className="flex flex-col gap-5">
            <BlockSkeleton ratio="16 / 7" />
            <CardSkeleton count={NEXT_COUNT} />
          </div>
        ) : !nearest ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-muted">{site.home.noUpcoming}</p>
        ) : (
          <div className="flex flex-col gap-5 md:gap-6">
            <FeaturedEvent event={nearest} />
            {next.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
                {next.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            )}
            {upcoming.length > 1 + NEXT_COUNT && (
              <Link
                to="/events"
                className="flex h-12 items-center justify-center self-center rounded-2xl border-[1.5px] border-primary px-8 font-bold text-primary hover:bg-tint"
              >
                {site.home.allUpcoming}
              </Link>
            )}
          </div>
        )}
      </section>

      <div className="py-4 md:py-6">
        <HowToJoin />
      </div>

      {past.length > 0 && (
        <section aria-labelledby="past" className="py-8 md:py-14">
          <div className="mb-4 flex items-end justify-between gap-4 md:mb-5">
            <h2 id="past" className="text-[22px] font-extrabold text-primary md:text-[28px]">
              {site.home.pastHeading}
            </h2>
            <Link to="/past-events" className="inline-flex min-h-11 items-center font-bold text-primary">
              {site.home.allPast}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {past.slice(0, PAST_COUNT).map((e) => (
              <PastEventTile key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
