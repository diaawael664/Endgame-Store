import fs from 'fs'
import { PrismaClient } from '@prisma/client'
import {
  fetchGameData,
  downloadAsWebp,
  hasRawgKey,
  validateKey,
  assetDir,
  assetWebPath,
  makeCoverThumb,
} from '../src/services/rawg'

// Enriches every game from RAWG as the single source of truth:
//   • fetches full metadata (rating, genres, dates, devs, publishers,
//     platforms, ESRB, Metacritic, description)
//   • downloads cover + hero + screenshots and converts them to WebP under
//     public/images/games/<slug>/  (cover.webp, hero.webp, screenshot-N.webp)
//   • writes local asset paths + metadata back to the DB
//   • clears any leftover placeholder for games RAWG can't match
//
//   npm run enrich            # use cache where present
//   npm run enrich -- --force # ignore cache, re-fetch + re-download everything

const prisma = new PrismaClient()
const force = process.argv.includes('--force')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function main() {
  if (!hasRawgKey()) {
    console.error('\n  ✗ RAWG_API_KEY is not set (or still the "your_key_here" placeholder).')
    console.error('    1. Get a free key at https://rawg.io/apidocs')
    console.error('    2. Put it in server/.env →  RAWG_API_KEY="paste_your_real_key"')
    console.error('    3. Re-run:  npm run enrich\n')
    process.exit(1)
  }

  // Preflight: bail out BEFORE touching the DB if the key is rejected, so a
  // bad key can never strip existing covers.
  process.stdout.write('  Validating RAWG key… ')
  if (!(await validateKey())) {
    console.error('rejected.\n\n  ✗ RAWG returned an auth error for this key. Double-check it at')
    console.error('    https://rawg.io/apidocs and update server/.env. Nothing was changed.\n')
    process.exit(1)
  }
  console.log('ok.')

  const games = await prisma.game.findMany({ select: { id: true, title: true, slug: true } })
  console.log(`\n  Enriching ${games.length} games from RAWG${force ? ' (forced re-download)' : ''}…\n`)

  let ok = 0
  const misses: string[] = []

  for (const game of games) {
    try {
      const data = await fetchGameData(game.title, { force })

      if (data.notFound || !data.coverUrl) {
        // No RAWG match → remove any placeholder so nothing fake remains.
        await prisma.$transaction([
          prisma.game.update({
            where: { id: game.id },
            data: { coverImage: '', backgroundImage: null },
          }),
          prisma.screenshot.deleteMany({ where: { gameId: game.id } }),
        ])
        misses.push(game.title)
        console.log(`  – ${game.title.padEnd(44)} no RAWG match`)
        continue
      }

      // ---- download + convert assets ----
      // Skip files that already exist unless --force, so re-runs are fast and
      // idempotent. With --force, existing assets are replaced (higher quality).
      const dir = assetDir(game.slug)
      const grab = async (url: string | null, file: string): Promise<boolean> => {
        if (!url) return false
        const dest = `${dir}/${file}`
        if (!force && fs.existsSync(dest)) return true
        return downloadAsWebp(url, dest)
      }

      const coverOk = await grab(data.coverUrl, 'cover.webp')
      if (coverOk) await makeCoverThumb(game.slug)
      const heroOk = await grab(data.heroUrl, 'hero.webp')

      const shots: string[] = []
      for (let i = 0; i < data.screenshotUrls.length; i++) {
        const file = `screenshot-${i + 1}.webp`
        if (await grab(data.screenshotUrls[i], file)) shots.push(assetWebPath(game.slug, file))
      }

      // ---- write metadata + local paths ----
      const releaseDate = data.released ? new Date(data.released) : null
      await prisma.$transaction([
        prisma.game.update({
          where: { id: game.id },
          data: {
            coverImage: coverOk ? assetWebPath(game.slug, 'cover.webp') : '',
            backgroundImage: heroOk ? assetWebPath(game.slug, 'hero.webp') : null,
            ...(data.rating ? { rating: Math.round(data.rating * 10) / 10 } : {}),
            ...(data.ratingsCount ? { reviewsCount: data.ratingsCount } : {}),
            metacritic: data.metacritic ?? null,
            esrbRating: data.esrb ?? null,
            ...(releaseDate && !isNaN(releaseDate.getTime()) ? { releaseDate } : {}),
            ...(data.developers.length ? { developer: data.developers.join(', ') } : {}),
            ...(data.publishers.length ? { publisher: data.publishers.join(', ') } : {}),
            ...(data.genres.length ? { genre: data.genres[0] } : {}),
            ...(data.platforms.length ? { platforms: data.platforms.join(',') } : {}),
            ...(data.description ? { description: data.description } : {}),
          },
        }),
        prisma.screenshot.deleteMany({ where: { gameId: game.id } }),
        ...(shots.length
          ? [prisma.screenshot.createMany({ data: shots.map((url) => ({ url, gameId: game.id })) })]
          : []),
      ])

      ok++
      const badges = [
        coverOk ? 'cover' : null,
        heroOk ? 'hero' : null,
        `${shots.length} shots`,
        data.metacritic ? `MC ${data.metacritic}` : null,
        data.esrb ?? null,
      ]
        .filter(Boolean)
        .join(' · ')
      console.log(`  ✓ ${game.title.padEnd(44)} ${badges}`)

      await sleep(150) // be gentle with the API between fresh fetches
    } catch (err) {
      misses.push(game.title)
      console.log(`  ! ${game.title.padEnd(44)} ${(err as Error).message}`)
    }
  }

  console.log(`\n  Done: ${ok}/${games.length} enriched with local WebP assets.`)
  if (misses.length) {
    console.log(`\n  ${misses.length} without a RAWG match (styled title card will show — no placeholder image):`)
    console.log('    ' + misses.join(', '))
    console.log('  You can drop a manual cover at public/images/games/<slug>/cover.webp for these.')
  }

  // Sanity: warn if any placeholder URLs somehow survive in the DB.
  const leftover = await prisma.game.count({ where: { coverImage: { contains: 'placehold' } } })
  if (leftover > 0) console.log(`\n  ⚠ ${leftover} games still reference a placehold.co URL.`)
  else console.log('\n  ✓ No placeholder URLs remain in the database.')

  console.log('')
}

main()
  .catch((e) => {
    console.error('Enrichment failed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
