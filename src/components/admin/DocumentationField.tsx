/**
 * DocumentationField — trip photos. New photos are kept in the browser and
 * uploaded on "Simpan"; remove buttons are always visible so they work on phones.
 */
import { useState } from 'react'
import { X } from 'lucide-react'
import { publicImageUrl } from '../../lib/publicApi'
import { normalizeImageFile } from '../../lib/uploadImage'
import { admin } from '../../content/admin'
import { btn } from './styles'
import type { EventDocumentation } from '../../types'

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

export default function DocumentationField({
  docs,
  removedIds,
  staged,
  onAdd,
  onRemove,
  onRemoveStaged,
}: DocumentationFieldProps) {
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
        const file = await normalizeImageFile(raw)
        out.push({
          id: `staged-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          file,
          previewUrl: URL.createObjectURL(file),
        })
      } catch {
        failed.push(raw.name)
      }
    }
    if (failed.length) setError(admin.errors.readFiles(failed.join(', ')))
    if (out.length) onAdd(out)
    setProcessing(false)
  }

  const visible = docs.filter((d) => !removedIds.includes(d.id))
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
        {visible.map((doc, index) => {
          const n = index + 1
          return (
            <div key={doc.id} className="relative aspect-square overflow-hidden rounded-xl border border-line">
              <img src={publicImageUrl(doc.image_url)} alt="" loading="lazy" className="h-full w-full object-cover" />
              {removeBtn(admin.form.removePhoto(n), () => onRemove(doc.id))}
            </div>
          )
        })}
        {staged.map((s, index) => {
          const n = visible.length + index + 1
          return (
            <div
              key={s.id}
              className="relative aspect-square overflow-hidden rounded-xl border-2 border-dashed border-primary/50"
            >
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
      <input
        id="doc-input"
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        disabled={processing}
        className="sr-only"
      />
      {error && <p className="mt-1 text-[13px] font-semibold text-accent-deep">{error}</p>}
    </div>
  )
}
