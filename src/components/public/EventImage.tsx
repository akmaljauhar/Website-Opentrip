/**
 * EventImage — an event picture in a fixed-ratio box, so the page does not
 * jump while it loads. Uses the small/medium/large versions when they exist
 * (see lib/images.ts). Lazy by default; pass priority for the first image
 * on screen.
 */
import { useState } from 'react'
import { responsiveImage } from '../../lib/images'
import { site } from '../../content/site'

interface EventImageProps {
  path: string | null | undefined
  alt: string
  /** CSS aspect-ratio, e.g. "3 / 2" */
  ratio: string
  /** sizes attribute: how wide the image shows at each screen width */
  sizes: string
  /** contain keeps the whole poster visible (text on posters must not be cropped) */
  fit?: 'cover' | 'contain'
  priority?: boolean
  className?: string
}

export default function EventImage({ path, alt, ratio, sizes, fit = 'cover', priority, className = '' }: EventImageProps) {
  const [failed, setFailed] = useState(false)
  const img = responsiveImage(path, sizes)
  const show = Boolean(path) && !failed

  return (
    <div className={`relative overflow-hidden bg-tint-strong ${className}`} style={{ aspectRatio: ratio }}>
      {show ? (
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes={img.sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover'}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-muted">
          {site.imageFallbackLabel}
        </div>
      )}
    </div>
  )
}
