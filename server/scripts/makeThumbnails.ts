import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { PUBLIC_GAMES_DIR } from '../src/services/rawg'

// Generates a card-sized WebP thumbnail (cover-sm.webp, 640px wide) from each
// game's full cover.webp, so grids load an appropriately-sized image instead of
// the 1920px original. Safe to re-run; use --force to regenerate all.
//
//   npm run thumbs            # only create missing thumbnails
//   npm run thumbs -- --force # regenerate every thumbnail

const force = process.argv.includes('--force')
const WIDTH = 640
const QUALITY = 80

async function main() {
  if (!fs.existsSync(PUBLIC_GAMES_DIR)) {
    console.error('No game images directory found.')
    process.exit(1)
  }
  const slugs = fs
    .readdirSync(PUBLIC_GAMES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)

  let made = 0
  let skipped = 0
  for (const slug of slugs) {
    const cover = path.join(PUBLIC_GAMES_DIR, slug, 'cover.webp')
    const thumb = path.join(PUBLIC_GAMES_DIR, slug, 'cover-sm.webp')
    if (!fs.existsSync(cover)) continue
    if (!force && fs.existsSync(thumb)) {
      skipped++
      continue
    }
    try {
      await sharp(cover).resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(thumb)
      made++
    } catch (err) {
      console.log(`  ! ${slug}: ${(err as Error).message}`)
    }
  }
  console.log(`\n  Thumbnails: ${made} generated, ${skipped} already present.\n`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
