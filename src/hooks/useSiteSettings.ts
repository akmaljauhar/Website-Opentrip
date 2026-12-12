/**
 * useSiteSettings — reads the admin-editable settings (logo, contact,
 * social links) from Supabase once per page load and shares the result
 * with every component that asks. Empty values and "-" count as not set.
 */
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface SiteSettings {
  logo_url?: string
  contact_email?: string
  contact_phone?: string
  contact_address?: string
  social_instagram?: string
  social_tiktok?: string
  social_whatsapp?: string
}

let cache: Promise<SiteSettings> | null = null
const listeners = new Set<(s: SiteSettings) => void>()

function loadSettings(): Promise<SiteSettings> {
  if (!cache) {
    cache = Promise.resolve(supabase.from('site_settings').select('key, value')).then(({ data }) => {
      const out: Record<string, string> = {}
      for (const row of data ?? []) {
        const value = String(row.value ?? '').trim()
        if (value && value !== '-') out[row.key] = value
      }
      return out as SiteSettings
    })
  }
  return cache
}

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>({})
  useEffect(() => {
    let alive = true
    loadSettings().then((s) => alive && setSettings(s))
    listeners.add(setSettings)
    return () => {
      alive = false
      listeners.delete(setSettings)
    }
  }, [])
  return settings
}

/** Reloads settings after admin saves them, so the logo and links update at once. */
export async function refreshSiteSettings() {
  cache = null
  const s = await loadSettings()
  listeners.forEach((fn) => fn(s))
}

/** Turns "0877…", "+62877…" or a full link into a wa.me URL. */
export function whatsappUrl(input?: string): string | undefined {
  if (!input) return undefined
  if (input.startsWith('http')) return input
  let digits = input.replace(/[^0-9]/g, '')
  if (digits.startsWith('0')) digits = '62' + digits.slice(1)
  return digits ? `https://wa.me/${digits}` : undefined
}

/** Instagram/TikTok setting may be a handle or a full link. */
export function socialUrl(base: string, input?: string): string | undefined {
  if (!input) return undefined
  if (input.startsWith('http')) return input
  return base + input.replace(/^@/, '')
}
