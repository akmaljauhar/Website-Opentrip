/**
 * HowToJoin — the three steps to join a trip, on a navy panel,
 * with a WhatsApp button when a WhatsApp number is set in admin.
 */
import { site } from '../../content/site'
import { useSiteSettings, whatsappUrl } from '../../hooks/useSiteSettings'

export default function HowToJoin() {
  const wa = whatsappUrl(useSiteSettings().social_whatsapp)
  return (
    <section
      aria-labelledby="how-to-join"
      className="grid gap-4 rounded-[20px] bg-primary px-5 py-6 text-white md:grid-cols-4 md:items-center md:gap-8 md:p-10"
    >
      <h2 id="how-to-join" className="text-[22px] font-extrabold md:text-[28px]">
        {site.howTo.heading}
      </h2>
      <ol className="grid gap-3 md:col-span-3 md:grid-cols-3 md:gap-8">
        {site.howTo.steps.map((step, i) => (
          <li key={step} className="text-[15px] leading-relaxed md:text-base">
            <b>{i + 1}.</b> {step}
          </li>
        ))}
      </ol>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-13 items-center justify-center rounded-xl bg-accent-dark px-5 py-3.5 font-bold text-white hover:bg-accent-deep md:col-span-4 md:justify-self-start"
        >
          {site.howTo.cta}
        </a>
      )}
    </section>
  )
}
