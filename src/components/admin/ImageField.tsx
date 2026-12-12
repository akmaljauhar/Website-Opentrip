/**
 * ImageField — poster or card image of an event. The chosen file is shrunk
 * and uploaded right away; the event only uses it after "Simpan", and until
 * then the preview is labelled "Belum disimpan".
 */
import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { publicImageUrl } from '../../lib/publicApi'
import { uploadImage } from '../../lib/uploadImage'
import { errorMessage } from '../../lib/errors'
import { admin } from '../../content/admin'
import { btn } from './styles'

interface ImageFieldProps {
  label: string
  folderPath: string
  value: string | null
  savedValue: string | null
  onChange: (url: string | null) => void
  ratio: string
}

export default function ImageField({ label, folderPath, value, savedValue, onChange, ratio }: ImageFieldProps) {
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
      setError(admin.errors.upload(errorMessage(err)))
    }
    setBusy(false)
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold text-ink">{label}</p>
      <div className="flex items-start gap-4">
        <div
          className="relative w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-tint"
          style={{ aspectRatio: ratio }}
        >
          {value ? (
            <img src={publicImageUrl(value)} alt="" className="absolute inset-0 h-full w-full object-cover" />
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
