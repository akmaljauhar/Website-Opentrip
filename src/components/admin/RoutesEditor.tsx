/**
 * RoutesEditor — pickup points and prices for one event.
 * A compact table on desktop, one small card per pickup point on phones.
 * Prices are typed as digits and shown with thousand separators
 * ("180.000") so 18.000 and 180.000 are easy to tell apart.
 * City names suggest earlier ones to avoid "Tangerang"/"TANGERANG" splits.
 */
import { useId } from 'react'
import { ArrowUp, X } from 'lucide-react'
import { admin } from '../../content/admin'
import { inputClass } from './styles'
import type { RouteInput } from '../../lib/adminData'

const f = admin.form

const fmt = (n: number | null) => (n ? new Intl.NumberFormat('id-ID').format(n) : '')
const parse = (s: string) => {
  const digits = s.replace(/\D/g, '')
  return digits ? Number(digits) : 0
}

interface Props {
  routes: RouteInput[]
  onChange: (routes: RouteInput[]) => void
  cities: string[]
  showDetails: boolean
}

export default function RoutesEditor({ routes, onChange, cities, showDetails }: Props) {
  const listId = useId()
  const update = (i: number, patch: Partial<RouteInput>) =>
    onChange(routes.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const remove = (i: number) => onChange(routes.filter((_, j) => j !== i))
  const moveUp = (i: number) => {
    if (i === 0) return
    const next = [...routes]
    ;[next[i - 1], next[i]] = [next[i], next[i - 1]]
    onChange(next)
  }

  const cols = showDetails
    ? 'md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_minmax(0,0.6fr)_auto_auto]'
    : 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto]'

  return (
    <div>
      <datalist id={listId}>
        {cities.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <div className={`hidden gap-2 px-1 pb-2 text-[13px] font-semibold text-muted md:grid ${cols}`} aria-hidden="true">
        <span>{f.city}</span>
        <span>{f.meetingPoint}</span>
        <span>{f.price}</span>
        <span>{f.priceMax}</span>
        {showDetails && <span>{f.departure}</span>}
        {showDetails && <span>{f.routeFull}</span>}
        <span className="w-[92px]" />
      </div>

      <ol className="flex flex-col gap-2">
        {routes.map((r, i) => {
          const n = i + 1
          const badRange = r.price_max !== null && r.price_max > 0 && r.price_max < r.price
          const cell = 'flex flex-col gap-1'
          const lab = 'text-[13px] font-semibold text-ink md:sr-only'
          return (
            <li
              key={i}
              className={`grid grid-cols-2 items-start gap-2 rounded-xl border border-line bg-surface p-3 md:items-center md:rounded-lg md:border-0 md:bg-transparent md:p-1 ${cols}`}
            >
              <label className={cell}>
                <span className={lab}>{f.city}</span>
                <input
                  list={listId}
                  value={r.city}
                  onChange={(e) => update(i, { city: e.target.value })}
                  placeholder={f.cityPh}
                  className={inputClass}
                />
              </label>
              <label className={cell}>
                <span className={lab}>{f.meetingPoint}</span>
                <input
                  value={r.meeting_point}
                  onChange={(e) => update(i, { meeting_point: e.target.value })}
                  placeholder={f.meetingPointPh}
                  className={inputClass}
                />
              </label>
              <label className={cell}>
                <span className={lab}>{f.price}</span>
                <input
                  inputMode="numeric"
                  value={fmt(r.price)}
                  onChange={(e) => update(i, { price: parse(e.target.value) })}
                  placeholder="180.000"
                  className={inputClass}
                />
              </label>
              <label className={cell}>
                <span className={lab}>{f.priceMax}</span>
                <input
                  inputMode="numeric"
                  value={fmt(r.price_max)}
                  onChange={(e) => update(i, { price_max: e.target.value.trim() ? parse(e.target.value) : null })}
                  aria-invalid={badRange || undefined}
                  className={`${inputClass} ${badRange ? 'border-accent-dark' : ''}`}
                />
                {badRange && <span className="text-[12px] font-semibold text-accent-deep">{f.priceMaxError}</span>}
              </label>
              {showDetails && (
                <label className={cell}>
                  <span className={lab}>{f.departure}</span>
                  <input
                    value={r.departure_time}
                    onChange={(e) => update(i, { departure_time: e.target.value })}
                    placeholder={f.departurePh}
                    className={inputClass}
                  />
                </label>
              )}
              {showDetails && (
                <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={r.is_full}
                    onChange={(e) => update(i, { is_full: e.target.checked })}
                    className="h-5 w-5 accent-primary"
                  />
                  <span className="md:sr-only">{f.routeFull}</span>
                </label>
              )}
              <div className="col-span-2 flex justify-end gap-1 md:col-span-1">
                <button
                  type="button"
                  onClick={() => moveUp(i)}
                  disabled={i === 0}
                  aria-label={f.moveUp(n)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-tint disabled:opacity-30"
                >
                  <ArrowUp size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label={f.removeRoute(n)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-accent-deep hover:bg-alert-bg"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
