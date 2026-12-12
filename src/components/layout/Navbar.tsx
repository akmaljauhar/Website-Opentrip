/**
 * Navbar — public site header: a floating glass bar with logo, page links
 * and a WhatsApp button on desktop; a menu button that opens the same links
 * in a glass panel on phones.
 */
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import LanguageSwitch from './LanguageSwitch'
import { site } from '../../content/site'
import { useSiteSettings, whatsappUrl } from '../../hooks/useSiteSettings'

export default function Navbar() {
  const { pathname } = useLocation()
  // The menu belongs to the page it was opened on, so it closes after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const wa = whatsappUrl(useSiteSettings().social_whatsapp)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-[15px] font-semibold transition-colors ${
      isActive ? 'bg-white text-primary shadow-sm' : 'text-ink hover:bg-white/70 hover:text-primary'
    }`

  return (
    <header className="sticky top-0 z-50 px-3 pt-2.75 md:px-5 md:pt-3.25">
      <div className="glass mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full pl-5 pr-2 md:pl-6">
        <Link to="/" aria-label={site.homeLinkLabel} className="flex items-center">
          <Logo className="h-9 w-auto" />
        </Link>

        <nav aria-label={site.navLabel} className="hidden items-center gap-1 md:flex">
          {site.nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          <LanguageSwitch className="ml-1" />
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 rounded-full bg-primary px-5 py-3 text-[15px] font-semibold text-white hover:bg-primary-light"
            >
              {site.navContactLabel}
            </a>
          )}
        </nav>

        <div className="flex items-center gap-1.5 md:hidden">
          <LanguageSwitch />
          <button
            type="button"
            onClick={() => setOpenOn(open ? null : pathname)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? site.menuCloseLabel : site.menuOpenLabel}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-primary"
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label={site.navLabel}
          className="glass mx-auto mt-2 max-w-6xl rounded-3xl p-3 md:hidden"
        >
          {site.nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `block rounded-2xl px-4 py-3.5 text-base font-semibold ${isActive ? 'bg-white text-primary shadow-sm' : 'text-ink'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex h-12 items-center justify-center rounded-full bg-primary font-semibold text-white"
            >
              {site.navContactLabel}
            </a>
          )}
        </nav>
      )}
    </header>
  )
}
