/**
 * App — routes. Public pages share the Navbar/Footer frame; admin pages
 * have their own layout. The favicon follows the logo set in admin.
 * Public pages are redrawn in the visitor's language when it changes.
 * Admin pages are loaded only when opened, so visitors never download them.
 */
import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useLanguage } from './content/site'
import { publicImageUrl } from './lib/publicApi'
import { useSiteSettings } from './hooks/useSiteSettings'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ScrollToTop from './components/layout/ScrollToTop'

import Home from './pages/public/Home'
import Events from './pages/public/Events'
import EventDetail from './pages/public/EventDetail'
import PastEvents from './pages/public/PastEvents'

const AdminLayout = lazy(() => import('./components/layout/AdminLayout'))
const Login = lazy(() => import('./pages/admin/Login'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const EventForm = lazy(() => import('./pages/admin/EventForm'))
const EventList = lazy(() => import('./pages/admin/EventList'))
const Settings = lazy(() => import('./pages/admin/Settings'))

/** Navbar, page and footer, redrawn whenever the visitor switches language. */
function PublicFrame() {
  const language = useLanguage()
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])
  return (
    <div key={language} className="flex flex-1 flex-col">
      <Navbar />
      <main id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<EventDetail />} />
          <Route path="/past-events" element={<PastEvents />} />
          <Route path="/past-events/:slug" element={<EventDetail />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

/** Admin is always in Indonesian. */
function AdminLanguage() {
  useEffect(() => {
    document.documentElement.lang = 'id'
  }, [])
  return null
}

export default function App() {
  const { logo_url } = useSiteSettings()
  useEffect(() => {
    if (!logo_url) return
    const link = document.querySelector<HTMLLinkElement>("link[rel~='icon']") || document.createElement('link')
    link.rel = 'icon'
    link.href = publicImageUrl(logo_url)
    document.head.appendChild(link)
  }, [logo_url])

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Suspense fallback={null}>
        <Routes>
          {/* Public routes */}
          <Route path="*" element={<PublicFrame />} />

          {/* Admin routes */}
          <Route
            path="/admin/login"
            element={
              <>
                <AdminLanguage />
                <Login />
              </>
            }
          />
          <Route
            path="/admin"
            element={
              <>
                <AdminLanguage />
                <AdminLayout />
              </>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="events" element={<EventList status="open" />} />
            <Route path="events/draft" element={<EventList status="draft" />} />
            <Route path="events/past" element={<EventList status="past" />} />
            {/* Different keys so the form starts fresh when a new event becomes an edit. */}
            <Route path="events/new" element={<EventForm key="new" />} />
            <Route path="events/edit/:id" element={<EventForm key="edit" />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Suspense>
    </div>
  )
}
