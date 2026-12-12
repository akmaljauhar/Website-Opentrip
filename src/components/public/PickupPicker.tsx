/**
 * PickupPicker — pickup points grouped by city. Phones show one city at a
 * time behind a row of city buttons instead of one long list; the chosen
 * city is reported up so the sticky register bar can show its price.
 */
import { formatRoutePrice } from '../../lib/events'
import { site } from '../../content/site'
import type { EventRoute } from '../../types'

interface PickupPickerProps {
  groups: [string, EventRoute[]][]
  city: string
  onCity: (city: string) => void
  showPrices: boolean
}

export default function PickupPicker({ groups, city, onCity, showPrices }: PickupPickerProps) {
  const routes = groups.find(([c]) => c === city)?.[1] ?? []
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={site.detail.cityPickerLabel} className="flex flex-wrap gap-2">
        {groups.map(([c]) => {
          const active = c === city
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => onCity(c)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
                active ? 'bg-primary text-white' : 'border border-line bg-white text-ink hover:border-primary'
              }`}
            >
              {c}
            </button>
          )
        })}
      </div>
      <ul className="divide-y divide-tint rounded-2xl border border-line bg-white">
        {routes.map((r) => (
          <li key={r.id} className="flex items-baseline justify-between gap-4 px-4 py-3.5">
            <span className="min-w-0">
              <span className="block text-[15px] text-ink">{r.meeting_point || city}</span>
              {r.departure_time && (
                <span className="block text-sm text-muted">
                  {site.detail.departs} {r.departure_time}
                </span>
              )}
            </span>
            {showPrices &&
              (r.is_full ? (
                <span className="shrink-0 rounded-md bg-alert-bg px-2 py-0.5 text-sm font-bold text-accent-deep">{site.detail.routeFull}</span>
              ) : (
                <span className="shrink-0 font-bold text-ink">{formatRoutePrice(r)}</span>
              ))}
          </li>
        ))}
      </ul>
    </div>
  )
}

