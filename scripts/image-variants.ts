/**
 * Pre-render every raster image in public/ as WebP at the fixed widths next/image
 * asks for, into public/_img/<width>/<path>.webp. src/lib/image-loader.ts points
 * srcset at these static files, so Vercel never runs its Image Optimization (a
 * Hobby plan allows only a few thousand transformations a month; crawlers alone
 * used them up and paused the project).
 *
 *   bun scripts/image-variants.ts           # runs before `next build`
 *   bun scripts/image-variants.ts --force   # re-encode even if up to date
 *
 * Variants newer than their source are skipped, so local re-runs are cheap.
 */

import { existsSync, mkdirSync, readdirSync, statSync } from 'fs'
import { availableParallelism } from 'os'
import { dirname, join, relative } from 'path'
import sharp from 'sharp'
import { IMAGE_WIDTHS, RASTER, VARIANT_DIR, variantPath } from '../src/lib/image-variants'

const PUBLIC = join(import.meta.dir, '..', 'public')
const OUT = join(PUBLIC, VARIANT_DIR)
const force = process.argv.includes('--force')

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (path !== OUT) yield* walk(path)
    } else if (RASTER.test(entry.name)) {
      yield path
    }
  }
}

const sources = [...walk(PUBLIC)]

// Variants drop the source extension, so foo.png and foo.jpg would collide.
const seen = new Map<string, string>()
for (const file of sources) {
  const key = variantPath(`/${relative(PUBLIC, file)}`, 0)
  const clash = seen.get(key)
  if (clash) throw new Error(`Image variants would collide: ${clash} and ${file}`)
  seen.set(key, file)
}

const jobs = sources.flatMap((file) => {
  const src = `/${relative(PUBLIC, file).split('\\').join('/')}`
  const mtime = statSync(file).mtimeMs
  return IMAGE_WIDTHS.flatMap((width) => {
    const out = join(PUBLIC, variantPath(src, width))
    return !force && existsSync(out) && statSync(out).mtimeMs >= mtime ? [] : [{ file, out, width }]
  })
})

const started = performance.now()
let next = 0
async function worker() {
  while (next < jobs.length) {
    const { file, out, width } = jobs[next++]
    mkdirSync(dirname(out), { recursive: true })
    await sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 4 }).toFile(out)
  }
}
await Promise.all(Array.from({ length: availableParallelism() }, worker))

const seconds = ((performance.now() - started) / 1000).toFixed(1)
console.log(`Image variants: ${sources.length} sources × ${IMAGE_WIDTHS.length} widths, ${jobs.length} written in ${seconds}s`)
