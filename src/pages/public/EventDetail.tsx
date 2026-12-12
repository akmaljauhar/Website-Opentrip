/**
 * EventDetail (/events/:slug and /past-events/:slug) — poster shown whole,
 * a ticket card with date, starting price and venue, the description,
 * pickup points by city, documentation photos, and a register bar that
 * stays at the bottom of the screen on phones.
 */
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Check } from 'lucide-react'
import { useEvent } from '../../hooks/useEvent'
import { usePageMeta } from '../../hooks/usePageMeta'
import EventImage from '../../components/public/EventImage'
import PickupPicker from '../../components/public/PickupPicker'
import { BlockSkeleton } from '../../components/public/Skeleton'
import {
  firstDate,
  formatDateLong,
  formatDateRange,
  formatRupiah,
  isPast,
  minPrice,
  routesByCity,
  registrationState,
  sortedDates,
} from '../../lib/events'
import { site } from '../../content/site'

export default function EventDetail() {
  const { event, loading, error } = useEvent()
  const groups = useMemo(() => routesByCity(event?.event_routes), [event])
  const [city, setCity] = useState('')

  useEffect(() => {
    if (groups.length && !groups.some(([c]) => c === city)) setCity(groups[0][0])
  }, [groups, city])

  usePageMeta(event?.title, event ? `${event.title} · ${formatDateRange(event)}` : undefined)

  if (loading) {
    return (
      <div className="mx-auto min-h-[150svh] max-w-6xl px-5 pt-4 md:px-8 md:pt-8" aria-busy="true">
        <div className="h-11" />
        <div className="grid gap-6 pb-12 pt-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:pt-4">
          <BlockSkeleton ratio="2 / 3" />
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-primary">{site.detail.notFoundTitle}</h1>
        <p className="mt-2 text-muted">{site.detail.notFoundBody}</p>
        <Link to="/events" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-primary">
          <ArrowLeft size={16} aria-hidden="true" /> {site.detail.back}
        </Link>
      </div>
    )
  }

  const past = isPast(event)
  const dates = sortedDates(event)
  const lowest = minPrice(event.event_routes)
  const cityRoutes = groups.find(([c]) => c === city)?.[1]
  const cityLowest = minPrice(cityRoutes)
  const reg = registrationState(event)
  const canRegister = reg === 'open'
  const includes = (event.includes ?? []).map((s) => s.trim()).filter(Boolean)
  const docs = [...(event.event_documentation ?? [])].sort((a, b) => a.display_order - b.display_order)

  const registerButton = (className: string) => (
    <a
      href={event.google_form_url!}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-accent-dark font-bold text-white hover:bg-accent-deep ${className}`}
    >
      {site.detail.register}
      <ExternalLink size={16} aria-hidden="true" />
      <span className="sr-only">({site.detail.registerNote})</span>
    </a>
  )

  return (
    <div className={canRegister ? 'pb-24 md:pb-0' : ''}>
      <div className="mx-auto max-w-6xl px-5 pt-4 md:px-8 md:pt-8">
        <Link
          to={past ? '/past-events' : '/events'}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-primary"
        >
          <ArrowLeft size={16} aria-hidden="true" /> {past ? site.detail.backPast : site.detail.back}
        </Link>
      </div>

      <div className="mx-auto grid max-w-6xl gap-6 px-5 pb-12 pt-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:px-8 md:pt-4">
        <div className="md:sticky md:top-24 md:self-start">
          <EventImage
            path={event.poster_url || event.thumbnail_url}
            alt={`Poster ${event.title}`}
            ratio="2 / 3"
            fit="contain"
            sizes="(min-width: 1152px) 440px, (min-width: 768px) 40vw, 100vw"
            priority
            className="rounded-[20px]"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <section className="overflow-hidden rounded-[20px] border border-line bg-white">
            <div className="p-5 md:p-6">
              {past && (
                <p className="mb-2 inline-block rounded-md bg-tint px-2 py-1 text-xs font-bold text-primary">
                  {site.detail.pastNotice}
                </p>
              )}
              <h1 className="text-2xl font-extrabold leading-tight text-primary md:text-4xl">{event.title}</h1>
            </div>
            <dl className="grid grid-cols-2 border-t-2 border-dashed border-line">
              <div className="border-r border-line px-5 py-3.5 md:px-6">
                <dt className="text-xs text-muted">{site.detail.date}</dt>
                <dd className="mt-0.5 font-bold text-ink">
                  {dates.length > 1 ? formatDateRange(event) : firstDate(event) ? formatDateLong(firstDate(event)!) : '—'}
                </dd>
              </div>
              <div className="px-5 py-3.5 md:px-6">
                <dt className="text-xs text-muted">{site.detail.priceFrom}</dt>
                <dd className="mt-0.5 font-bold text-ink">{lowest !== undefined && !past ? formatRupiah(lowest) : '—'}</dd>
              </div>
              {event.registration_deadline && !past && (
                <div className="col-span-2 border-t border-line px-5 py-3.5 md:px-6">
                  <dt className="text-xs text-muted">{site.detail.deadline}</dt>
                  <dd className="mt-0.5 font-bold text-ink">{formatDateLong(event.registration_deadline)}</dd>
                </div>
              )}
              {event.event_location && (
                <div className="col-span-2 border-t border-line px-5 py-3.5 md:px-6">
                  <dt className="text-xs text-muted">{site.detail.venue}</dt>
                  <dd className="mt-0.5 font-bold text-ink">{event.event_location}</dd>
                </div>
              )}
            </dl>
            {canRegister && <div className="hidden border-t border-line p-6 md:block">{registerButton('h-13 w-full')}</div>}
            {(reg === 'full' || reg === 'closed') && (
              <div className="border-t border-line bg-alert-bg px-5 py-4 md:px-6" role="status">
                <p className="font-extrabold text-accent-deep">{reg === 'full' ? site.detail.full : site.detail.closed}</p>
                <p className="text-sm text-ink">{reg === 'full' ? site.detail.fullBody : site.detail.closedBody}</p>
              </div>
            )}
          </section>

          {event.description?.trim() && (
            <section aria-labelledby="about">
              <h2 id="about" className="mb-2.5 text-xl font-extrabold text-primary">
                {site.detail.about}
              </h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">{event.description.trim()}</p>
            </section>
          )}

          {includes.length > 0 && (
            <section aria-labelledby="includes">
              <h2 id="includes" className="mb-2.5 text-xl font-extrabold text-primary">
                {site.detail.includes}
              </h2>
              <ul className="flex flex-col gap-2">
                {includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[15px] text-ink">
                    <Check size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {event.notes?.trim() && (
            <section aria-labelledby="notes" className="rounded-2xl border border-line bg-tint p-5">
              <h2 id="notes" className="mb-2 text-lg font-extrabold text-primary">
                {site.detail.notes}
              </h2>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">{event.notes.trim()}</p>
            </section>
          )}

          {groups.length > 0 && (
            <section aria-labelledby="pickup">
              <h2 id="pickup" className="mb-3 text-xl font-extrabold text-primary">
                {past ? site.detail.pickupPast : site.detail.pickup}
              </h2>
              <PickupPicker groups={groups} city={city} onCity={setCity} showPrices={!past} />
            </section>
          )}

          {docs.length > 0 && (
            <section aria-labelledby="docs">
              <h2 id="docs" className="mb-3 text-xl font-extrabold text-primary">
                {site.detail.documentation}
              </h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {docs.map((d) => (
                  <EventImage
                    key={d.id}
                    path={d.image_url}
                    alt={`${site.detail.documentation} ${event.title}`}
                    ratio="1 / 1"
                    sizes="(min-width: 768px) 220px, 50vw"
                    className="rounded-xl"
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {canRegister && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 md:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">
              {city ? `${city} · ${site.detail.priceFromShort}` : site.detail.priceFrom}
            </p>
            <p className="text-lg font-extrabold text-primary">
              {cityLowest !== undefined ? formatRupiah(cityLowest) : lowest !== undefined ? formatRupiah(lowest) : '—'}
            </p>
          </div>
          {registerButton('h-13 px-6')}
        </div>
      )}
    </div>
  )
}
