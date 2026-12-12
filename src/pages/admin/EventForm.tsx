/**
 * EventForm (/admin/events/new, /admin/events/new?from=<id>, /admin/events/edit/:id)
 * Create, duplicate or edit an event in one go:
 * - the event id is made up front, so images can be added before the first save;
 * - the link (slug) is set once and only changes when the admin edits it;
 * - pickup points can be copied from another event;
 * - every save step is checked and failures are shown on the page;
 * - leaving with unsaved changes asks first.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom'
import slugify from 'slugify'
import { ArrowLeft, ExternalLink, Plus, X } from 'lucide-react'
import { admin } from '../../content/admin'
import { Card, Notice, PageTitle, SelectField, TextArea, TextField } from '../../components/admin/ui'
import { btn, inputClass } from '../../components/admin/styles'
import ImageField from '../../components/admin/ImageField'
import DocumentationField, { type StagedDocFile } from '../../components/admin/DocumentationField'
import RoutesEditor from '../../components/admin/RoutesEditor'
import {
  addDocumentation,
  emptyRoute,
  fetchAllEvents,
  fetchEvent,
  hasDetailsFields,
  isSlugTaken,
  removeDocumentation,
  removeImageFiles,
  saveEvent,
  type EventInput,
  type RouteInput,
} from '../../lib/adminData'
import { uploadImage } from '../../lib/uploadImage'
import { errorMessage } from '../../lib/errors'
import { isPast } from '../../lib/events'
import type { EventDocumentation, EventStatus, EventWithDetails } from '../../types'

const f = admin.form
const toSlug = (s: string) => slugify(s, { lower: true, strict: true })

type FormState = Omit<EventInput, 'id' | 'isNew'>

const blank: FormState = {
  title: '',
  slug: '',
  description: '',
  event_location: '',
  status: 'draft',
  poster_url: null,
  thumbnail_url: null,
  google_form_url: '',
  artist_name: '',
  registration_deadline: null,
  is_full: false,
  includes: [],
  notes: '',
  dates: [''],
  routes: [emptyRoute()],
}

function fromEvent(e: EventWithDetails, duplicate: boolean): FormState {
  const routes: RouteInput[] = [...(e.event_routes ?? [])]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((r) => ({
      city: r.city,
      meeting_point: r.meeting_point,
      price: r.price,
      price_max: r.price_max,
      departure_time: r.departure_time ?? '',
      is_full: r.is_full ?? false,
    }))
  return {
    title: duplicate ? `${e.title} (salinan)` : e.title,
    slug: duplicate ? '' : e.slug,
    description: e.description ?? '',
    event_location: e.event_location ?? '',
    status: duplicate ? 'draft' : e.status,
    poster_url: duplicate ? null : e.poster_url,
    thumbnail_url: duplicate ? null : e.thumbnail_url,
    google_form_url: e.google_form_url ?? '',
    artist_name: e.artist_name ?? '',
    registration_deadline: duplicate ? null : (e.registration_deadline ?? null),
    is_full: duplicate ? false : (e.is_full ?? false),
    includes: e.includes ?? [],
    notes: e.notes ?? '',
    dates: duplicate || !e.event_dates?.length ? [''] : e.event_dates.map((d) => d.event_date).sort(),
    routes: routes.length ? routes : [emptyRoute()],
  }
}

export default function EventForm() {
  const { id: editId } = useParams<{ id: string }>()
  const [params] = useSearchParams()
  const fromId = params.get('from')
  const navigate = useNavigate()
  const location = useLocation()
  const isNew = !editId

  const [eventId] = useState(() => editId ?? crypto.randomUUID())
  const [form, setForm] = useState<FormState>(blank)
  const [saved, setSaved] = useState<FormState>(blank)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [docs, setDocs] = useState<EventDocumentation[]>([])
  const [removedDocIds, setRemovedDocIds] = useState<string[]>([])
  const [staged, setStaged] = useState<StagedDocFile[]>([])
  const [allEvents, setAllEvents] = useState<EventWithDetails[]>([])
  const [details, setDetails] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [message, setMessage] = useState<string | null>(() =>
    (location.state as { justSaved?: boolean } | null)?.justSaved ? f.saved : null
  )
  const [copyFrom, setCopyFrom] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [all, hasDetails] = await Promise.all([fetchAllEvents(), hasDetailsFields()])
        if (!alive) return
        setAllEvents(all)
        setDetails(hasDetails)
        const source = editId ?? fromId
        if (source) {
          const e = await fetchEvent(source)
          if (!alive) return
          const state = fromEvent(e, !editId)
          if (!editId) state.slug = toSlug(state.title)
          setForm(state)
          setSaved(editId ? state : blank)
          if (editId) setDocs(e.event_documentation ?? [])
        }
      } catch (err) {
        setErrors([errorMessage(err)])
      }
      setLoading(false)
    })()
    return () => {
      alive = false
    }
  }, [editId, fromId])

  const dirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(saved) || staged.length > 0 || removedDocIds.length > 0,
    [form, saved, staged, removedDocIds]
  )

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // Free photo previews when leaving the page.
  const stagedRef = useRef(staged)
  useEffect(() => {
    stagedRef.current = staged
  }, [staged])
  useEffect(() => () => stagedRef.current.forEach((s) => URL.revokeObjectURL(s.previewUrl)), [])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setMessage(null)
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'title' && !slugTouched) next.slug = toSlug(String(value))
      return next
    })
  }

  const cities = useMemo(() => {
    const seen = new Map<string, string>()
    for (const e of allEvents)
      for (const r of e.event_routes ?? []) {
        const c = r.city.trim()
        if (c && !seen.has(c.toLowerCase())) seen.set(c.toLowerCase(), c)
      }
    return [...seen.values()].sort()
  }, [allEvents])

  const copySources = allEvents.filter((e) => e.id !== eventId && (e.event_routes?.length ?? 0) > 0)

  const applyCopy = () => {
    const src = copySources.find((e) => e.id === copyFrom)
    if (!src) return
    const hasRoutes = form.routes.some((r) => r.city.trim())
    if (hasRoutes && !window.confirm(f.copyRoutesConfirm(src.event_routes.length, src.title))) return
    set('routes', fromEvent(src, true).routes)
  }

  const backTo = `/admin/events${form.status === 'open' ? '' : '/' + form.status}`
  const leave = () => {
    if (dirty && !window.confirm(f.unsaved)) return
    navigate(isNew ? '/admin/events' : backTo)
  }

  const validate = async (): Promise<string[]> => {
    const v = f.validation
    const out: string[] = []
    if (!form.title.trim()) out.push(v.title)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) out.push(v.slug)
    else if (await isSlugTaken(form.slug, isNew ? undefined : eventId)) out.push(v.slugTaken)
    const bad = form.routes.find(
      (r) => r.city.trim() && r.price_max !== null && r.price_max > 0 && r.price_max < r.price
    )
    if (bad) out.push(v.priceRange(bad.city))
    if (form.status === 'open') {
      if (!form.dates.some(Boolean)) out.push(v.date)
      if (!form.google_form_url?.trim()) out.push(v.formUrl)
      if (!form.poster_url) out.push(v.poster)
      if (!form.routes.some((r) => r.city.trim() && r.price > 0)) out.push(v.route)
    }
    return out
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const problems = await validate()
      setErrors(problems)
      if (problems.length) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setSaving(false)
        return
      }
      await saveEvent({ ...form, id: eventId, isNew: isNew })

      const uploaded: string[] = []
      for (const photo of staged) uploaded.push(await uploadImage(photo.file, `${eventId}/documentation`))
      const keptDocs = docs.filter((d) => !removedDocIds.includes(d.id))
      await addDocumentation(eventId, uploaded, keptDocs.length)
      await removeDocumentation(docs.filter((d) => removedDocIds.includes(d.id)))

      const replaced = [saved.poster_url, saved.thumbnail_url].filter(
        (u) => u && u !== form.poster_url && u !== form.thumbnail_url
      )
      await removeImageFiles(replaced)

      staged.forEach((s) => URL.revokeObjectURL(s.previewUrl))
      setStaged([])
      setRemovedDocIds([])
      if (isNew) {
        // Open the saved event in edit mode (a fresh form, see App.tsx) and say it was saved.
        setSaved(form)
        setSaving(false)
        navigate(`/admin/events/edit/${eventId}`, { replace: true, state: { justSaved: true } })
        return
      }
      const fresh = await fetchEvent(eventId)
      const state = fromEvent(fresh, false)
      setForm(state)
      setSaved(state)
      setDocs(fresh.event_documentation ?? [])
      setMessage(f.saved)
    } catch (err) {
      setErrors([errorMessage(err)])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-8 w-1/3 animate-pulse rounded-xl bg-tint" />
        <div className="h-64 animate-pulse rounded-2xl bg-tint" />
      </div>
    )
  }

  const pageTitle = isNew ? (fromId ? f.titleDuplicate : f.titleNew) : f.titleEdit
  const publicPath = `/${saved.status === 'past' ? 'past-events' : 'events'}/${saved.slug}`
  const publicUrl = `${window.location.origin}/${form.status === 'past' ? 'past-events' : 'events'}/${form.slug || '…'}`
  const datesPassed =
    !isNew &&
    isPast({
      status: form.status,
      event_dates: form.dates.filter(Boolean).map((d) => ({ event_date: d })),
    } as unknown as EventWithDetails)

  return (
    <div className="pb-24">
      <button type="button" onClick={leave} className={`${btn.ghost} -ml-3 mb-2`}>
        <ArrowLeft size={18} aria-hidden="true" />{' '}
        {admin.list.titles[saved.status === 'draft' || isNew ? 'draft' : saved.status]}
      </button>
      <PageTitle
        title={pageTitle}
        subtitle={isNew ? undefined : saved.title}
        actions={
          !isNew && saved.status !== 'draft' ? (
            <Link to={publicPath} target="_blank" className={btn.secondary}>
              {f.viewOnSite} <ExternalLink size={16} aria-hidden="true" />
            </Link>
          ) : undefined
        }
      />

      <form onSubmit={handleSave} className="space-y-4" noValidate>
        {errors.length > 0 && (
          <Notice tone="error">
            <p className="font-bold">{f.errorsTitle}</p>
            <ul className="mt-1 list-disc pl-5">
              {errors.map((er) => (
                <li key={er}>{er}</li>
              ))}
            </ul>
          </Notice>
        )}
        {message && <Notice tone="success">{message}</Notice>}
        {datesPassed && form.status === 'open' && <Notice tone="warn">{admin.datePassedNotice}</Notice>}
        {!details && <Notice tone="info">{f.detailsMissing}</Notice>}

        <Card title={f.basic}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              wrapClass="md:col-span-2"
              label={f.eventTitle}
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder={f.eventTitlePh}
              required
            />
            {details && (
              <TextField
                label={f.artist}
                hint={f.artistHint}
                value={form.artist_name}
                onChange={(e) => set('artist_name', e.target.value)}
                placeholder={f.artistPh}
              />
            )}
            <TextField
              label={f.venue}
              value={form.event_location}
              onChange={(e) => set('event_location', e.target.value)}
              placeholder={f.venuePh}
            />
            <TextField
              wrapClass="md:col-span-2"
              label={f.slug}
              hint={f.slugHint(publicUrl)}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true)
                set('slug', toSlug(e.target.value.replace(/\s/g, '-')) || e.target.value.toLowerCase())
              }}
            />
            <SelectField
              label={f.statusLabel}
              hint={admin.status[form.status].hint}
              value={form.status}
              onChange={(e) => set('status', e.target.value as EventStatus)}
            >
              {(['draft', 'open', 'past'] as EventStatus[]).map((s) => (
                <option key={s} value={s}>
                  {admin.status[s].label}
                </option>
              ))}
            </SelectField>
            <TextArea
              wrapClass="md:col-span-2"
              label={f.description}
              hint={f.descriptionHint}
              rows={6}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>
        </Card>

        <Card title={f.media}>
          <p className="mb-4 text-[13px] text-muted">{f.imageNote}</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <ImageField
              label={f.poster}
              folderPath={`${eventId}/poster`}
              ratio="2 / 3"
              value={form.poster_url}
              savedValue={saved.poster_url}
              onChange={(u) => set('poster_url', u)}
            />
            <ImageField
              label={f.card}
              folderPath={`${eventId}/thumbnail`}
              ratio="3 / 2"
              value={form.thumbnail_url}
              savedValue={saved.thumbnail_url}
              onChange={(u) => set('thumbnail_url', u)}
            />
          </div>
        </Card>

        <Card
          title={f.dates}
          actions={
            <button type="button" onClick={() => set('dates', [...form.dates, ''])} className={btn.ghost}>
              <Plus size={16} aria-hidden="true" /> {f.addDate}
            </button>
          }
        >
          <ol className="flex flex-col gap-2">
            {form.dates.map((d, i) => (
              <li key={i} className="flex items-center gap-2">
                <label className="sr-only" htmlFor={`date-${i}`}>
                  {f.datesLabel(i + 1)}
                </label>
                <input
                  id={`date-${i}`}
                  type="date"
                  value={d}
                  onChange={(e) =>
                    set(
                      'dates',
                      form.dates.map((x, j) => (j === i ? e.target.value : x))
                    )
                  }
                  className={`${inputClass} max-w-xs`}
                />
                {form.dates.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        'dates',
                        form.dates.filter((_, j) => j !== i)
                      )
                    }
                    aria-label={f.removeDate(i + 1)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-accent-deep hover:bg-alert-bg"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ol>
        </Card>

        <Card title={f.registration}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              wrapClass="md:col-span-2"
              type="url"
              label={f.formUrl}
              value={form.google_form_url ?? ''}
              onChange={(e) => set('google_form_url', e.target.value)}
              placeholder="https://docs.google.com/forms/d/…"
            />
            {details && (
              <>
                <TextField
                  type="date"
                  label={f.deadline}
                  hint={f.deadlineHint}
                  value={form.registration_deadline ?? ''}
                  onChange={(e) => set('registration_deadline', e.target.value || null)}
                />
                <div>
                  <label className="flex min-h-11 items-center gap-3 text-[15px] font-semibold text-ink md:mt-7">
                    <input
                      type="checkbox"
                      checked={form.is_full}
                      onChange={(e) => set('is_full', e.target.checked)}
                      className="h-5 w-5 accent-primary"
                    />
                    {f.full}
                  </label>
                  <p className="text-[13px] text-muted">{f.fullHint}</p>
                </div>
                <TextArea
                  label={f.includes}
                  hint={f.includesHint}
                  rows={5}
                  value={form.includes.join('\n')}
                  onChange={(e) => set('includes', e.target.value.split('\n'))}
                />
                <TextArea
                  label={f.notes}
                  hint={f.notesHint}
                  rows={5}
                  value={form.notes}
                  onChange={(e) => set('notes', e.target.value)}
                />
              </>
            )}
          </div>
        </Card>

        <Card
          title={f.routes}
          actions={
            <button type="button" onClick={() => set('routes', [...form.routes, emptyRoute()])} className={btn.ghost}>
              <Plus size={16} aria-hidden="true" /> {f.addRoute}
            </button>
          }
        >
          <p className="mb-3 text-[13px] text-muted">{f.routesHint}</p>
          {copySources.length > 0 && (
            <div className="mb-4 flex flex-wrap items-end gap-2 rounded-xl bg-tint p-3">
              <SelectField
                wrapClass="min-w-0 flex-1"
                label={f.copyRoutes}
                value={copyFrom}
                onChange={(e) => setCopyFrom(e.target.value)}
              >
                <option value="">{f.copyRoutesPick}</option>
                {copySources.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} ({e.event_routes.length})
                  </option>
                ))}
              </SelectField>
              <button type="button" onClick={applyCopy} disabled={!copyFrom} className={btn.secondary}>
                {f.copyRoutesApply}
              </button>
            </div>
          )}
          <RoutesEditor routes={form.routes} onChange={(r) => set('routes', r)} cities={cities} showDetails={details} />
        </Card>

        <Card title={f.documentation}>
          <DocumentationField
            docs={docs}
            removedIds={removedDocIds}
            staged={staged}
            onAdd={(files) => setStaged((p) => [...p, ...files])}
            onRemove={(id) => setRemovedDocIds((p) => [...p, id])}
            onRemoveStaged={(id) =>
              setStaged((p) => {
                const t = p.find((s) => s.id === id)
                if (t) URL.revokeObjectURL(t.previewUrl)
                return p.filter((s) => s.id !== id)
              })
            }
          />
        </Card>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-7xl items-center gap-2">
            <button type="submit" disabled={saving} className={`${btn.primary} flex-1 md:flex-none md:px-8`}>
              {saving ? f.saving : f.save}
            </button>
            <button type="button" onClick={leave} className={btn.secondary}>
              {f.cancel}
            </button>
            {dirty && !saving && (
              <span className="hidden text-sm font-semibold text-amber-900 md:inline">{f.notSavedYet}</span>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
