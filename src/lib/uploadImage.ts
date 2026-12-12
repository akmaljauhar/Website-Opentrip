/**
 * uploadImage — the single path every admin image upload goes through.
 * Converts HEIC, shrinks the image into small/medium/large versions in the
 * browser (see images.ts) and stores them in the "events" bucket.
 * Returns the public URL of the largest version, which is what the database keeps.
 */
import { supabase } from './supabase'
import { toWebImage } from './imageUtils'
import { fileStem, makeImageVariants, IMAGE_WIDTHS } from './images'

export async function uploadImage(raw: File, folderPath: string): Promise<string> {
  const file = await toWebImage(raw)
  const variants = await makeImageVariants(file)
  const stem = `${Date.now()}-${fileStem(raw.name)}`
  const largest = IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]
  let largestPath = ''

  for (const v of variants) {
    const path = `${folderPath}/${stem}-w${v.width}.${v.ext}`
    const { error } = await supabase.storage.from('events').upload(path, v.blob, {
      contentType: v.blob.type,
      cacheControl: '31536000',
      upsert: true,
    })
    if (error) throw error
    if (v.width === largest) largestPath = path
  }

  return supabase.storage.from('events').getPublicUrl(largestPath).data.publicUrl
}
