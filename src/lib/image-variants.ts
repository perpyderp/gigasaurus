/**
 * Shared by the next/image loader (src/lib/image-loader.ts), next.config.ts and
 * the build step that renders the files (scripts/image-variants.ts).
 *
 * These are the only widths next/image puts in a srcset, and each one has a
 * pre-rendered file, so the loader never has to round to a width that wasn't built.
 */
export const IMAGE_SIZES = [96, 256]
export const DEVICE_SIZES = [640, 1080, 1920]
export const IMAGE_WIDTHS = [...IMAGE_SIZES, ...DEVICE_SIZES]

export const VARIANT_DIR = '_img'
export const RASTER = /\.(png|jpe?g|webp)$/i

/** `/images/a/b.png` at 640 → `/_img/640/images/a/b.webp` */
export const variantPath = (src: string, width: number) => `/${VARIANT_DIR}/${width}${src.replace(RASTER, '.webp')}`
