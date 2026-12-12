/**
 * Navbar — public site header: logo, page links and a WhatsApp button
 * on desktop; a menu button that opens the same links on phones.
 */
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import { site } from '../../content/site'
import { useSiteSettings, whatsappUrl } from '../../hooks/useSiteSettings'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const wa = whatsappUrl(useSiteSettings().social_whatsapp)

  useEffect(() => setOpen(false), [pathname])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-[15px] font-semibold transition-colors ${
      isActive ? 'text-primary bg-tint' : 'text-ink hover:text-primary hover:bg-tint'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 md:px-8">
        <Link to="/" aria-label={site.homeLinkLabel} className="flex items-center">
          <Logo className="h-10 w-auto" />
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-2 md:flex">
          {site.nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-3 rounded-xl bg-primary px-5 py-3 text-[15px] font-semibold text-white hover:bg-primary-light"
            >
              {site.navContactLabel}
            </a>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? site.menuCloseLabel : site.menuOpenLabel}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line text-primary md:hidden"
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Utama" className="border-t border-line bg-white px-5 pb-5 pt-2 md:hidden">
          {site.nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3.5 text-base font-semibold ${isActive ? 'bg-tint text-primary' : 'text-ink'}`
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
              className="mt-3 flex h-12 items-center justify-center rounded-xl bg-primary font-semibold text-white"
            >
              {site.navContactLabel}
            </a>
          )}
        </nav>
      )}
    </header>
  )
}
