/**
 * images.ts — image sizes for the public site.
 *
 * Admin uploads are saved in three widths next to each other, e.g.
 *   <name>-w480.webp, <name>-w800.webp, <name>-w1200.webp
 * (see uploadImage.ts). The database keeps only the -w1200 URL; when a URL
 * ends that way, the other widths are offered through srcset so a phone
 * downloads the small one. Older images without versions are shown as they are.
 */
import { publicImageUrl } from './publicApi'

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
