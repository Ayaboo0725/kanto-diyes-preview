import type { CSSProperties, ImgHTMLAttributes } from 'react'
import manifest from '../data/images.json'

export type ImageName = keyof typeof manifest

const BASE = import.meta.env.BASE_URL // '/' locally, '/<repo>/' on GitHub Pages

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> & {
  name: ImageName
  alt: string
  sizes?: string
  priority?: boolean
  fit?: 'cover' | 'contain'
}

export function imgSrc(name: ImageName, width = 960) {
  const m = manifest[name]
  const w = m.widths.find((x) => x >= width) ?? m.widths[m.widths.length - 1]
  return `${BASE}images/${name}-${w}.webp`
}

export function imgMeta(name: ImageName) {
  return manifest[name]
}

/** Responsive WebP image with intrinsic size (prevents layout shift). */
export default function Img({ name, alt, sizes = '100vw', priority, fit = 'cover', className, style, ...rest }: Props) {
  const m = manifest[name]
  const srcSet = m.widths.map((w) => `${BASE}images/${name}-${w}.webp ${w}w`).join(', ')
  const s: CSSProperties = { objectFit: fit, ...style }
  return (
    <img
      src={imgSrc(name, 960)}
      srcSet={srcSet}
      sizes={sizes}
      width={m.w}
      height={m.h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={className}
      style={s}
      {...rest}
    />
  )
}
