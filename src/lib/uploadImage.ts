/**
 * uploadImage — the single path every admin image upload goes through.
 * Converts iPhone HEIC photos to JPEG, shrinks the image into the
 * IMAGE_WIDTHS versions in the browser and stores them in the storage bucket.
 * Returns the public URL of the largest version, which is what the database keeps.
 */
import { storage } from './supabase'
import { IMAGE_WIDTHS } from './images'

const ONE_YEAR_SECONDS = '31536000'

/** Uploads one file to `path`; file names are unique, so it may be cached for a year. */
export async function uploadFile(path: string, file: Blob): Promise<string> {
  const { error } = await storage().upload(path, file, {
    contentType: file.type,
    cacheControl: ONE_YEAR_SECONDS,
    upsert: true,
  })
  if (error) throw error
  return storage().getPublicUrl(path).data.publicUrl
}

/** Uploads an event image in three widths and returns the URL of the largest. */
export async function uploadImage(raw: File, folderPath: string): Promise<string> {
  const file = await normalizeImageFile(raw)
  const variants = await makeImageVariants(file)
  const stem = `${Date.now()}-${fileStem(raw.name)}`
  const largest = IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]
  let largestUrl = ''
  for (const v of variants) {
    const url = await uploadFile(`${folderPath}/${stem}-w${v.width}.${v.ext}`, v.blob)
    if (v.width === largest) largestUrl = url
  }
  return largestUrl
}

/** Uploads the site logo as-is (kept small, transparency preserved). */
export async function uploadLogo(raw: File): Promise<string> {
  const file = await normalizeImageFile(raw)
  const ext = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase() ?? 'png'
  return uploadFile(`site/logo-${Date.now()}-${fileStem(file.name)}.${ext}`, file)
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
