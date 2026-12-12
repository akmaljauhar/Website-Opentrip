/**
 * LanguageSwitch — "ID | EN" toggle for the public site. The current
 * language is marked with aria-pressed; the choice is remembered.
 */
import { LANGUAGES, setLanguage, site, useLanguage } from '../../content/site'

export default function LanguageSwitch({ className = '' }: { className?: string }) {
  const language = useLanguage()
  return (
    <div role="group" aria-label={site.languageLabel} className={`flex rounded-full bg-white/70 p-1 ${className}`}>
      {LANGUAGES.map((option) => {
        const active = option.code === language
        return (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            aria-pressed={active}
            aria-label={option.name}
            onClick={() => setLanguage(option.code)}
            className={`h-10 min-w-10 rounded-full px-2.5 text-sm font-bold transition-colors ${
              active ? 'bg-primary text-white' : 'text-primary hover:bg-white'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
