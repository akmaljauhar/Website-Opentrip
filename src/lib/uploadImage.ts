/**
 * uploadImage — the single path every admin image upload goes through.
 * Converts HEIC, shrinks the image into small/medium/large versions in the
 * browser (see images.ts) and stores them in the storage bucket.
 * Returns the public URL of the largest version, which is what the database keeps.
 */
import { storage } from './supabase'
import { fileStem, makeImageVariants, normalizeImageFile, IMAGE_WIDTHS } from './images'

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
