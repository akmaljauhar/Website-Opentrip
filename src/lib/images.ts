/**
 * images.ts — image sizes for the public site and compression for admin uploads.
 *
 * Upload (admin): the browser shrinks the chosen file and saves three versions
 * next to each other in Supabase Storage, e.g.
 *   <name>-w480.webp, <name>-w800.webp, <name>-w1200.webp
 * The database keeps only the -w1200 URL. The original large file is never uploaded.
 *
 * Display (public): when a URL ends in -w1200.webp, the other two widths are
 * offered through srcset so a phone downloads the small one. Older images
 * uploaded before this change have no versions and are shown as they are.
 *
 * HEIC photos from iPhones are converted to JPEG first (normalizeImageFile).
 */
import { publicImageUrl } from './supabase'

export const IMAGE_WIDTHS = [480, 800, 1200] as const
const LARGEST = IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]
const VARIANT_RE = new RegExp(`-w${LARGEST}\\.(webp|jpg)$`)

/** src, srcSet and sizes for an <img>. */
export function responsiveImage(path: string | null | undefined, sizes: string) {
  const src = publicImageUrl(path)
  const match = src.match(VARIANT_RE)
  if (!match) return { src, sizes: undefined, srcSet: undefined }
  const ext = match[1]
  const base = src.slice(0, -match[0].length)
  const srcSet = IMAGE_WIDTHS.map((w) => `${base}-w${w}.${ext} ${w}w`).join(', ')
  return { src, srcSet, sizes }
}

export interface ImageVariant {
  width: number
  blob: Blob
  ext: 'webp' | 'jpg'
}

/** Quality for the encoder: high enough that poster text stays sharp. */
const QUALITY = 0.82

/**
 * Shrinks an image in the browser into IMAGE_WIDTHS versions (never wider
 * than the original). WebP where the browser can encode it, JPEG otherwise
 * (older Safari).
 */
export async function makeImageVariants(file: File): Promise<ImageVariant[]> {
  const bitmap = await createImageBitmap(file)
  try {
    const variants: ImageVariant[] = []
    for (const target of IMAGE_WIDTHS) {
      const width = Math.min(target, bitmap.width)
      const height = Math.round((bitmap.height * width) / bitmap.width)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas not available')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(bitmap, 0, 0, width, height)
      let blob = await toBlob(canvas, 'image/webp')
      let ext: ImageVariant['ext'] = 'webp'
      if (blob.type !== 'image/webp') {
        blob = await toBlob(canvas, 'image/jpeg')
        ext = 'jpg'
      }
      variants.push({ width: target, blob, ext })
    }
    return variants
  } finally {
    bitmap.close()
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Encoding failed'))), type, QUALITY)
  )
}

/** Safe file stem: "BTS ARIRANG (1).png" -> "bts-arirang-1" */
export function fileStem(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'image'
  )
}

const WEB_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml']

function isHeic(file: File): boolean {
  return file.type === 'image/heic' || file.type === 'image/heif' || /\.hei[cf]$/i.test(file.name)
}

/** Converts iPhone HEIC/HEIF photos to JPEG; any other file is returned unchanged. */
export async function normalizeImageFile(file: File): Promise<File> {
  if (WEB_IMAGE_TYPES.includes(file.type) || !isHeic(file)) return file
  const heic2any = (await import('heic2any')).default
  const blob = (await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 })) as Blob
  return new File([blob], file.name.replace(/\.hei[cf]$/i, '.jpg'), { type: 'image/jpeg' })
}
