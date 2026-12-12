/**
 * EventFormParts — pieces of the admin event form:
 * DeleteDialog (confirm permanent delete), ImageField (poster / card image,
 * uploaded and shrunk immediately, applied on Save) and DocumentationField
 * (photos staged locally, uploaded on Save; remove buttons always visible,
 * so they work on phones).
 */
import { useEffect, useRef, useState } from 'react'
import { X, ImagePlus } from 'lucide-react'
import { getSupabaseImageUrl } from '../../lib/supabase'
import { toWebImage } from '../../lib/imageUtils'
import { uploadImage } from '../../lib/uploadImage'
import { admin } from '../../content/admin'
import { btn } from './ui'
import type { EventDocumentation } from '../../types'

interface DeleteDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  busy?: boolean
}

export function DeleteDialog({ isOpen, onClose, onConfirm, title, busy }: DeleteDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!isOpen) return
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-body" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 id="del-title" className="mb-2 text-lg font-extrabold text-ink">
          {admin.deleteDialog.title}
        </h2>
        <p id="del-body" className="mb-6 text-sm text-muted">
          {admin.deleteDialog.body(title)}
        </p>
        <div className="flex gap-3">
          <button ref={cancelRef} type="button" onClick={onClose} className={`${btn.secondary} flex-1`}>
            {admin.deleteDialog.cancel}
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className={`${btn.danger} flex-1`}>
            {admin.deleteDialog.confirm}
          </button>
        </div>
      </div>
    </div>
  )
}

interface ImageFieldProps {
  label: string
  folderPath: string
  value: string | null
  savedValue: string | null
  onChange: (url: string | null) => void
  ratio: string
}

export function ImageField({ label, folderPath, value, savedValue, onChange, ratio }: ImageFieldProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputId = `img-${folderPath.replace(/\W/g, '-')}`

  const handle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0]
    e.target.value = ''
    if (!raw) return
    setError(null)
    setBusy(true)
    try {
      onChange(await uploadImage(raw, folderPath))
    } catch (err) {
      setError(err instanceof Error ? `Gagal upload: ${err.message}` : 'Gagal upload gambar.')
    }
    setBusy(false)
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-ink">{label}</p>
      <div className="flex items-start gap-4">
        <div className="relative w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-tint" style={{ aspectRatio: ratio }}>
          {value ? (
            <img src={getSupabaseImageUrl(value)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <ImagePlus className="absolute inset-0 m-auto text-muted" size={24} aria-hidden="true" />
          )}
          {value !== savedValue && (
            <span className="absolute inset-x-0 bottom-0 bg-amber-100 py-0.5 text-center text-[11px] font-bold text-amber-900">
              {admin.form.notSavedYet}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className={`${btn.secondary} cursor-pointer`}>
            {busy ? admin.form.uploading : value ? admin.form.change : admin.form.upload}
          </label>
          <input id={inputId} type="file" accept="image/*" onChange={handle} disabled={busy} className="sr-only" />
          {value && (
            <button type="button" onClick={() => onChange(null)} className={btn.dangerGhost}>
              {admin.form.remove}
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-1 text-[13px] font-semibold text-accent-deep">{error}</p>}
    </div>
  )
}

export interface StagedDocFile {
  id: string
  file: File
  previewUrl: string
}

interface DocumentationFieldProps {
  docs: EventDocumentation[]
  removedIds: string[]
  staged: StagedDocFile[]
  onAdd: (files: StagedDocFile[]) => void
  onRemove: (id: string) => void
  onRemoveStaged: (id: string) => void
}

export function DocumentationField({ docs, removedIds, staged, onAdd, onRemove, onRemoveStaged }: DocumentationFieldProps) {
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!files.length) return
    setError(null)
    setProcessing(true)
    const failed: string[] = []
    const out: StagedDocFile[] = []
    for (const raw of files) {
      try {
        const file = await toWebImage(raw)
        out.push({ id: `staged-${Date.now()}-${Math.random().toString(36).slice(2)}`, file, previewUrl: URL.createObjectURL(file) })
      } catch {
        failed.push(raw.name)
      }
    }
    if (failed.length) setError(`Gagal membaca: ${failed.join(', ')}`)
    if (out.length) onAdd(out)
    setProcessing(false)
  }

  const visible = docs.filter((d) => !removedIds.includes(d.id))
  let n = 0
  const removeBtn = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-accent-deep shadow"
    >
      <X size={18} aria-hidden="true" />
    </button>
  )

  return (
    <div>
      <p className="mb-3 text-[13px] text-muted">{admin.form.documentationHint}</p>
      <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {visible.map((doc) => {
          n += 1
          return (
            <div key={doc.id} className="relative aspect-square overflow-hidden rounded-xl border border-line">
              <img src={getSupabaseImageUrl(doc.image_url)} alt="" loading="lazy" className="h-full w-full object-cover" />
              {removeBtn(admin.form.removePhoto(n), () => onRemove(doc.id))}
            </div>
          )
        })}
        {staged.map((s) => {
          n += 1
          return (
            <div key={s.id} className="relative aspect-square overflow-hidden rounded-xl border-2 border-dashed border-primary/50">
              <img src={s.previewUrl} alt="" className="h-full w-full object-cover" />
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">
                {admin.form.newPhoto}
              </span>
              {removeBtn(admin.form.removePhoto(n), () => onRemoveStaged(s.id))}
            </div>
          )
        })}
      </div>
      <label htmlFor="doc-input" className={`${btn.secondary} cursor-pointer`}>
        {processing ? admin.form.uploading : admin.form.addPhotos}
      </label>
      <input id="doc-input" type="file" accept="image/*" multiple onChange={handleFiles} disabled={processing} className="sr-only" />
      {error && <p className="mt-1 text-[13px] font-semibold text-accent-deep">{error}</p>}
    </div>
  )
}
