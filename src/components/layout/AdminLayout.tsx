/**
 * AdminLayout — frame for every admin page: top bar (logo, "Lihat situs",
 * "Keluar"), one navigation list that is a sidebar on desktop and a
 * drop-down on phones, and the page itself. Sends visitors who are not
 * signed in to the login page.
 */
import { useEffect, useState } from 'react'
import { Outlet, Navigate, NavLink, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  FilePen,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Plus,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { admin } from '../../content/admin'
import { btn } from '../admin/styles'
import Logo from './Logo'

const icons = [LayoutDashboard, CalendarCheck, FilePen, History, Settings]

export default function AdminLayout() {
  const { isAdmin, loading, logout } = useAuth()
  const location = useLocation()
  // The menu belongs to the page it was opened on, so it closes after navigating.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null)
  const menuOpen = menuOpenOn === location.pathname

  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.content = 'noindex'
    document.title = 'Admin · Citravel'
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface" aria-busy="true">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }
  if (!isAdmin) return <Navigate to="/admin/login" replace />

  const nav = (
    <ul className="flex flex-col gap-1">
      {admin.nav.map((item, i) => {
        const Icon = icons[i]
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition-colors ${
                  isActive ? 'bg-primary text-white' : 'text-ink hover:bg-tint'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="min-h-screen bg-surface font-sans text-ink">
      <header className="sticky top-0 z-50 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Link to="/admin" className="flex items-center gap-2" aria-label={admin.homeLabel}>
            <Logo className="h-8 w-auto" />
            <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-bold text-primary">Admin</span>
          </Link>
          <div className="flex items-center gap-1">
            <div className="hidden items-center gap-1 md:flex">
              <Link to="/" target="_blank" className={btn.ghost}>
                {admin.viewSite} <ExternalLink size={16} aria-hidden="true" />
              </Link>
              <button type="button" onClick={logout} className={btn.ghost}>
                <LogOut size={16} aria-hidden="true" /> {admin.logout}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpenOn(menuOpen ? null : location.pathname)}
              aria-expanded={menuOpen}
              aria-controls="admin-nav-mobile"
              aria-label={menuOpen ? admin.menuClose : admin.menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-xl text-ink hover:bg-tint md:hidden"
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="admin-nav-mobile"
            aria-label={admin.menuLabel}
            className="border-t border-line bg-white px-4 py-3 md:hidden"
          >
            {nav}
            <div className="mt-2 flex gap-2 border-t border-line pt-2">
              <Link to="/" target="_blank" className={`${btn.ghost} flex-1`}>
                {admin.viewSite} <ExternalLink size={16} aria-hidden="true" />
              </Link>
              <button type="button" onClick={logout} className={`${btn.ghost} flex-1`}>
                <LogOut size={16} aria-hidden="true" /> {admin.logout}
              </button>
            </div>
          </nav>
        )}
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <aside className="hidden w-52 shrink-0 md:block">
          <nav aria-label={admin.menuLabel} className="sticky top-24">
            <Link to="/admin/events/new" className={`${btn.primary} mb-4 w-full`}>
              <Plus size={18} aria-hidden="true" /> {admin.newEvent}
            </Link>
            {nav}
          </nav>
        </aside>
        <main id="main" className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
