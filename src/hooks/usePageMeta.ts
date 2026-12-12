/**
 * usePageMeta — sets the browser tab title and meta description per page.
 * (Link previews in WhatsApp read index.html only; per-event previews need
 * server-side rendering and are out of scope here.)
 */
import { useEffect } from 'react'
import { site } from '../content/site'

export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${site.name}` : site.meta.title
    const tag = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (tag) tag.content = description || site.meta.description
  }, [title, description])
}
