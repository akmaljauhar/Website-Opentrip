import { defineConfig, loadEnv, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { publishedEventsUrl, siteSettingsUrl } from './src/lib/queries'

/**
 * Adds <link rel="preload"> tags for the two public Supabase reads, so the
 * browser fetches the event list while it is still downloading the app.
 * The URLs come from the same functions the app uses, so the preload is reused.
 */
function preloadPublicData(env: Record<string, string>): Plugin {
  return {
    name: 'preload-public-data',
    transformIndexHtml() {
      const url = env.VITE_SUPABASE_URL
      const key = env.VITE_SUPABASE_ANON_KEY
      if (!url || !key) return []
      return [publishedEventsUrl(url, key), siteSettingsUrl(url, key)].map((href) => ({
        tag: 'link',
        attrs: { rel: 'preload', as: 'fetch', href, crossorigin: '' },
        injectTo: 'head' as const,
      }))
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [tailwindcss(), preloadPublicData(env)],
  }
})
