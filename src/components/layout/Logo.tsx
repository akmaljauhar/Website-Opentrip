/**
 * Logo — Citravel's logo from site settings (uploaded in admin),
 * with a text wordmark while it loads or if it is missing.
 */
import { useState } from 'react'
import { getSupabaseImageUrl } from '../../lib/supabase'
import { useSiteSettings } from '../../hooks/useSiteSettings'

interface LogoProps {
  className?: string
  white?: boolean
}

export default function Logo({ className = '', white = false }: LogoProps) {
  const { logo_url } = useSiteSettings()
  const [failed, setFailed] = useState(false)

  if (logo_url && !failed) {
    return (
      <img
        src={getSupabaseImageUrl(logo_url)}
        alt="Citravel"
        width={120}
        height={40}
        className={`object-contain ${className}`}
        onError={() => setFailed(true)}
      />
    )
  }

  return (
    <span className={`text-2xl font-extrabold tracking-tight ${white ? 'text-white' : 'text-primary'}`}>
      Citravel
    </span>
  )
}
