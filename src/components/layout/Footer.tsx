/**
 * Footer — social links, phone and address from site settings.
 * Anything an admin left empty (or set to "-") is simply not shown.
 */
import { site } from '../../content/site'
import { socialUrl, useSiteSettings, whatsappUrl } from '../../hooks/useSiteSettings'

export default function Footer() {
  const s = useSiteSettings()
  const links = [
    { label: 'Instagram', href: socialUrl('https://www.instagram.com/', s.social_instagram) },
    { label: 'TikTok', href: socialUrl('https://www.tiktok.com/@', s.social_tiktok) },
    { label: 'WhatsApp', href: whatsappUrl(s.social_whatsapp) },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href))

  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-1">
          <p>
            © {new Date().getFullYear()} {site.footer.rights}
            {s.contact_address && <> · {s.contact_address}</>}
          </p>
          {(s.contact_phone || s.contact_email) && (
            <p>
              {[s.contact_phone, s.contact_email].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        {links.length > 0 && (
          <ul className="flex gap-2" aria-label={site.footer.areaLabel}>
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-primary hover:bg-tint"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </footer>
  )
}
