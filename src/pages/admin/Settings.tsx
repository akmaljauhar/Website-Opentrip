/**
 * Settings (/admin/settings) — logo, contact and social links shown on the
 * public site. Saves report errors, and the site's cached settings are
 * refreshed right after saving so the new logo shows at once.
 */
import { useEffect, useState } from 'react'
import { supabase, getSupabaseImageUrl } from '../../lib/supabase'
import { toWebImage } from '../../lib/imageUtils'
import { refreshSiteSettings } from '../../hooks/useSiteSettings'
import { saveSettings, removeImageFiles } from '../../lib/adminData'
import { admin } from '../../content/admin'
import { Card, Notice, PageTitle, TextField, btn } from '../../components/admin/ui'

const s = admin.settings
type Values = Record<'contact_email' | 'contact_phone' | 'contact_address' | 'social_instagram' | 'social_tiktok' | 'social_whatsapp', string>
const empty: Values = { contact_email: '', contact_phone: '', contact_address: '', social_instagram: '', social_tiktok: '', social_whatsapp: '' }

export default function Settings() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [values, setValues] = useState<Values>(empty)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('key, value')
      .then(({ data, error }) => {
        if (error) return setMessage({ tone: 'error', text: `Gagal memuat pengaturan: ${error.message}` })
        const next = { ...empty }
        for (const row of data ?? []) {
          const v = String(row.value ?? '')
          if (row.key === 'logo_url') setLogoUrl(v || null)
          else if (row.key in next) next[row.key as keyof Values] = v === '-' ? '' : v
        }
        setValues(next)
      })
  }, [])

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [k]: e.target.value }))

  const handleLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.files?.[0]
    e.target.value = ''
    if (!raw) return
    setUploading(true)
    setMessage(null)
    try {
      const file = await toWebImage(raw)
      const path = `site/logo-${Date.now()}-${file.name}`
      const up = await supabase.storage.from('events').upload(path, file, { upsert: true, cacheControl: '31536000' })
      if (up.error) throw up.error
      const url = supabase.storage.from('events').getPublicUrl(path).data.publicUrl
      await saveSettings({ logo_url: url })
      if (logoUrl) await removeImageFiles([logoUrl])
      setLogoUrl(url)
      await refreshSiteSettings()
      setMessage({ tone: 'success', text: 'Logo tersimpan.' })
    } catch (err) {
      setMessage({ tone: 'error', text: `Gagal upload logo: ${err instanceof Error ? err.message : String(err)}` })
    }
    setUploading(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      await saveSettings(values)
      await refreshSiteSettings()
      setMessage({ tone: 'success', text: s.saved })
    } catch (err) {
      setMessage({ tone: 'error', text: err instanceof Error ? err.message : String(err) })
    }
    setSaving(false)
  }

  return (
    <div className="pb-8">
      <PageTitle title={s.title} subtitle={s.subtitle} />
      {message && (
        <div className="mb-4">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}

      <Card title={s.logo} className="mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-40 items-center justify-center rounded-xl border border-line bg-surface p-2">
            {logoUrl ? <img src={getSupabaseImageUrl(logoUrl)} alt="Logo sekarang" className="max-h-full max-w-full object-contain" /> : <span className="text-sm text-muted">Belum ada</span>}
          </div>
          <div>
            <label htmlFor="logo-input" className={`${btn.secondary} cursor-pointer`}>
              {uploading ? admin.form.uploading : logoUrl ? admin.form.change : admin.form.upload}
            </label>
            <input id="logo-input" type="file" accept="image/*" onChange={handleLogo} disabled={uploading} className="sr-only" />
            <p className="mt-1 text-[13px] text-muted">{s.logoHint}</p>
          </div>
        </div>
      </Card>

      <form onSubmit={handleSave} className="space-y-4">
        <Card title={s.contact}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label={s.phone} type="tel" value={values.contact_phone} onChange={set('contact_phone')} placeholder={s.phonePh} />
            <TextField label={s.email} type="email" value={values.contact_email} onChange={set('contact_email')} placeholder="nama@email.com" />
            <TextField wrapClass="md:col-span-2" label={s.address} value={values.contact_address} onChange={set('contact_address')} placeholder={s.addressPh} />
          </div>
        </Card>
        <Card title={s.social}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label={s.whatsapp} hint={s.whatsappHint} type="tel" value={values.social_whatsapp} onChange={set('social_whatsapp')} placeholder="0812 3456 7890" />
            <TextField label={s.instagram} value={values.social_instagram} onChange={set('social_instagram')} placeholder="@namaakun" />
            <TextField label={s.tiktok} value={values.social_tiktok} onChange={set('social_tiktok')} placeholder="@namaakun" />
          </div>
        </Card>
        <button type="submit" disabled={saving} className={`${btn.primary} px-8`}>
          {saving ? admin.form.saving : s.save}
        </button>
      </form>
    </div>
  )
}
