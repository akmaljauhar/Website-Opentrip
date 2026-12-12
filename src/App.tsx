/**
 * App — routes. Public pages share the Navbar/Footer frame; admin pages
 * have their own layout. The favicon follows the logo set in admin.
 */
import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { publicImageUrl } from './lib/supabase'
import { useSiteSettings } from './hooks/useSiteSettings'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AdminLayout from './components/layout/AdminLayout'
import ScrollToTop from './components/layout/ScrollToTop'

import Home from './pages/public/Home'
import Events from './pages/public/Events'
import EventDetail from './pages/public/EventDetail'
import PastEvents from './pages/public/PastEvents'

import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import EventForm from './pages/admin/EventForm'
import EventList from './pages/admin/EventList'
import Settings from './pages/admin/Settings'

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
      <Routes>
        {/* Public routes */}
        <Route
          path="*"
          element={
            <>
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
            </>
          }
        />

        {/* Admin routes */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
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
    </div>
  )
}
