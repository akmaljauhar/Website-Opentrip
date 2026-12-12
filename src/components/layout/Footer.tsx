/**
 * Footer — logo and social links on top, then one quiet line with
 * copyright, address and phone. Values come from site settings; anything
 * an admin left empty (or set to "-") is simply not shown.
 */
import { site } from '../../content/site'
import { socialUrl, useSiteSettings, whatsappUrl } from '../../hooks/useSiteSettings'
import Logo from './Logo'

export default function Footer() {
  const s = useSiteSettings()
  const links = [
    { label: 'Instagram', href: socialUrl('https://www.instagram.com/', s.social_instagram) },
    { label: 'TikTok', href: socialUrl('https://www.tiktok.com/@', s.social_tiktok) },
    { label: 'WhatsApp', href: whatsappUrl(s.social_whatsapp) },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href))

  const details = [s.contact_address, s.contact_phone, s.contact_email].filter(Boolean)

  return (
    <footer className="mt-6 border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <Logo className="h-8 w-auto shrink-0" />
          {links.length > 0 && (
            <ul className="-mr-2.5 flex flex-wrap justify-end md:gap-1" aria-label={site.footer.areaLabel}>
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full px-2.5 text-sm md:px-3 font-semibold text-primary hover:bg-tint"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-5 border-t border-line pt-5 text-xs leading-relaxed text-muted">
          <span className="inline-block whitespace-nowrap">
            © {new Date().getFullYear()} {site.footer.rights}
          </span>
          {details.map((d) => (
            <span key={d} className="inline-block whitespace-nowrap">
              <span aria-hidden="true" className="mx-2 text-line">
                |
              </span>
              {d}
            </span>
          ))}
        </p>
      </div>
    </footer>
  )
}
