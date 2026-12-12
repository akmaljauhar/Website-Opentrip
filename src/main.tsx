/**
 * main — mounts the app with the router. On public pages the event list and
 * site settings are requested before the first render, so the first poster
 * can start loading as soon as the page is drawn.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { loadPublishedEvents } from './hooks/usePublicEvents'
import { preloadSiteSettings } from './hooks/useSiteSettings'
import './index.css'

if (!window.location.pathname.startsWith('/admin')) {
  loadPublishedEvents().catch(() => {})
}
preloadSiteSettings()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
