/**
 * Settings (/admin/settings) — logo, contact and social links shown on the
 * public site. Saves report errors, and the site's cached settings are
 * refreshed right after saving so the new logo shows at once.
 */
import { useEffect, useState } from 'react'
import { publicImageUrl } from '../../lib/publicApi'
import { uploadLogo } from '../../lib/uploadImage'
import { errorMessage } from '../../lib/errors'
import { fetchSettings, removeImageFiles, saveSettings } from '../../lib/adminData'
import { refreshSiteSettings } from '../../hooks/useSiteSettings'
import { admin } from '../../content/admin'
import { Card, Notice, PageTitle, TextField } from '../../components/admin/ui'
import { btn } from '../../components/admin/styles'

const copy = admin.settings

/** Text settings edited on this page (keys in the site_settings table). */
const TEXT_KEYS = [
  'contact_email',
  'contact_phone',
  'contact_address',
  'social_instagram',
  'social_tiktok',
  'social_whatsapp',
] as const
type TextKey = (typeof TEXT_KEYS)[number]
type Values = Record<TextKey, string>

const EMPTY_VALUES = Object.fromEntries(TEXT_KEYS.map((key) => [key, ''])) as Values

/** "-" was used in the past to mean "not set". */
const cleanValue = (value: string | undefined) => (!value || value === '-' ? '' : value)

type Message = { tone: 'success' | 'error'; text: string }

export default function Settings() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [values, setValues] = useState<Values>(EMPTY_VALUES)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)

  useEffect(() => {
    fetchSettings()
      .then((stored) => {
        setLogoUrl(stored.logo_url || null)
        setValues(Object.fromEntries(TEXT_KEYS.map((key) => [key, cleanValue(stored[key])])) as Values)
      })
      .catch((err) => setMessage({ tone: 'error', text: errorMessage(err) }))
  }, [])

  const bind = (key: TextKey) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues((prev) => ({ ...prev, [key]: e.target.value })),
  })

  const handleLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setMessage(null)
    try {
      const url = await uploadLogo(file)
      await saveSettings({ logo_url: url })
      if (logoUrl) await removeImageFiles([logoUrl])
      setLogoUrl(url)
      await refreshSiteSettings()
      setMessage({ tone: 'success', text: copy.logoSaved })
    } catch (err) {
      setMessage({ tone: 'error', text: copy.logoFailed(errorMessage(err)) })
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
      setMessage({ tone: 'success', text: copy.saved })
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err) })
    }
    setSaving(false)
  }

  return (
    <div className="pb-8">
      <PageTitle title={copy.title} subtitle={copy.subtitle} />
      {message && (
        <div className="mb-4">
          <Notice tone={message.tone}>{message.text}</Notice>
        </div>
      )}

      <Card title={copy.logo} className="mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-40 items-center justify-center rounded-xl border border-line bg-surface p-2">
            {logoUrl ? (
              <img
                src={publicImageUrl(logoUrl)}
                alt={copy.logoCurrent}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-sm text-muted">{copy.logoNone}</span>
            )}
          </div>
          <div>
            <label htmlFor="logo-input" className={`${btn.secondary} cursor-pointer`}>
              {uploading ? admin.form.uploading : logoUrl ? admin.form.change : admin.form.upload}
            </label>
            <input
              id="logo-input"
              type="file"
              accept="image/*"
              onChange={handleLogo}
              disabled={uploading}
              className="sr-only"
            />
            <p className="mt-1 text-[13px] text-muted">{copy.logoHint}</p>
          </div>
        </div>
      </Card>

      <form onSubmit={handleSave} className="space-y-4">
        <Card title={copy.contact}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField label={copy.phone} type="tel" placeholder={copy.phonePh} {...bind('contact_phone')} />
            <TextField label={copy.email} type="email" placeholder="nama@email.com" {...bind('contact_email')} />
            <TextField
              wrapClass="md:col-span-2"
              label={copy.address}
              placeholder={copy.addressPh}
              {...bind('contact_address')}
            />
          </div>
        </Card>
        <Card title={copy.social}>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label={copy.whatsapp}
              hint={copy.whatsappHint}
              type="tel"
              placeholder="0812 3456 7890"
              {...bind('social_whatsapp')}
            />
            <TextField label={copy.instagram} placeholder="@namaakun" {...bind('social_instagram')} />
            <TextField label={copy.tiktok} placeholder="@namaakun" {...bind('social_tiktok')} />
          </div>
        </Card>
        <button type="submit" disabled={saving} className={`${btn.primary} px-8`}>
          {saving ? admin.form.saving : copy.save}
        </button>
      </form>
    </div>
  )
}
