/**
 * site.ts — the public copy in the visitor's language (Indonesian or English).
 *
 * `site` always reads from the current language, so components keep writing
 * `site.home.title`. The choice is remembered in localStorage. Admin pages
 * are always Indonesian. App.tsx re-renders the whole page when it changes.
 */
import { useSyncExternalStore } from 'react'
import { id, type SiteCopy } from './site.id'
import { en } from './site.en'

export type Language = 'id' | 'en'
export type { SiteCopy }

export const LANGUAGES: { code: Language; label: string; name: string }[] = [
  { code: 'id', label: 'ID', name: 'Bahasa Indonesia' },
  { code: 'en', label: 'EN', name: 'English' },
]

const STORAGE_KEY = 'citravel-language'
const copies: Record<Language, SiteCopy> = { id, en }
const listeners = new Set<() => void>()

function readStored(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

let chosen: Language = readStored()

const isAdminPage = () => window.location.pathname.startsWith('/admin')

/** The language pages are shown in right now (admin is always Indonesian). */
export function currentLanguage(): Language {
  return isAdminPage() ? 'id' : chosen
}

export function setLanguage(language: Language) {
  chosen = language
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  listeners.forEach((notify) => notify())
}

/** The chosen language; re-renders the caller when it changes. */
export function useLanguage(): Language {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    () => chosen
  )
}

/** Public copy that follows the current language. */
export const site: SiteCopy = new Proxy({} as SiteCopy, {
  get: (_, key) => copies[currentLanguage()][key as keyof SiteCopy],
})
