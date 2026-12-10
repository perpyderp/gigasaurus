'use client'

import type { ImageLoaderProps } from 'next/image'
import { RASTER, variantPath } from './image-variants'

/**
 * next/image loader that serves pre-rendered WebP variants from public/_img
 * (built by scripts/image-variants.ts) instead of Vercel Image Optimization.
 * SVGs, GIFs and non-local URLs are returned untouched.
 *
 * In dev the variants may not exist yet, so the original is served; the `w`
 * param only keeps next/image's "loader ignores width" check quiet.
 */
export default function imageLoader({ src, width }: ImageLoaderProps) {
  if (!src.startsWith('/') || src.startsWith('//')) return src
  if (process.env.NODE_ENV === 'development') return `${src}?w=${width}`
  return RASTER.test(src) ? variantPath(src, width) : src
}
