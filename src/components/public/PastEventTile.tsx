/**
 * PastEventTile — a finished trip as a photo card: the first documentation
 * photo (else the event image) with the artist, month and venue written
 * over a dark fade, and a glass label with the number of photos.
 */
import { Link } from 'react-router-dom'
import { Camera } from 'lucide-react'
import EventImage from './EventImage'
import { displayName, formatMonthYear, lastDate } from '../../lib/events'
import { site } from '../../content/site'
import type { EventWithDetails } from '../../types'

interface Props {
  event: EventWithDetails
  priority?: boolean
  sizes?: string
}

export default function PastEventTile({ event, priority, sizes = '(min-width: 1152px) 270px, (min-width: 768px) 25vw, 50vw' }: Props) {
  const docs = [...(event.event_documentation ?? [])].sort((a, b) => a.display_order - b.display_order)
  const picture = docs[0]?.image_url || event.thumbnail_url || event.poster_url
  const when = lastDate(event)
  return (
    <Link to={`/past-events/${event.slug}`} className="group relative block overflow-hidden rounded-2xl">
      <EventImage
        path={picture}
        alt={event.title}
        ratio="4 / 5"
        sizes={sizes}
        priority={priority}
        className="[&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      {docs.length > 0 && (
        <span className="glass-dark pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold">
          <Camera size={13} aria-hidden="true" /> {site.past.photos(docs.length)}
        </span>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 md:p-4">
        <p className="text-base font-extrabold leading-tight text-white md:text-lg">{displayName(event)}</p>
        <p className="mt-0.5 text-xs text-white/90 md:text-sm">
          {[when && formatMonthYear(when), event.event_location].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Link>
  )
}
