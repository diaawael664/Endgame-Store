import { PrismaClient } from '@prisma/client'
import {
  rawgGet,
  downloadAsWebp,
  assetDir,
  assetWebPath,
  slugify,
  hasRawgKey,
  validateKey,
  makeCoverThumb,
} from '../src/services/rawg'

// Expands the catalog with popular real titles from RAWG across PC, PlayStation,
// Xbox and Nintendo. Prices/discounts are assigned deterministically (RAWG has
// no pricing). Cover + hero + screenshots are downloaded and converted to WebP.
// Categories are created from RAWG genres so the genre filter stays in sync.
//
//   npm run expand            # add ~90 new games
//   npm run expand -- 150     # add up to 150 new games

const prisma = new PrismaClient()
const TARGET = Number(process.argv.find((a) => /^\d+$/.test(a))) || 90
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Normalized title match so a curated "God of War" and RAWG's "God of War (2018)"
// are recognised as the same game (dedup that slug-only comparison would miss).
const normTitle = (s: string) =>
  s
    .toLowerCase()
    .replace(/\((?:19|20)\d{2}\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|a|an)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const mapPlatform = (name: string): string | null => {
  const n = name.toLowerCase()
  if (n.includes('playstation')) return 'PlayStation'
  if (n.includes('xbox')) return 'Xbox'
  if (n.includes('nintendo')) return 'Nintendo'
  if (n.includes('pc') || n.includes('windows') || n.includes('linux') || n.includes('mac')) return 'PC'
  return null
}

const year = (d?: string | null) => (d ? Number(d.slice(0, 4)) : 2015)

// Deterministic pricing by recency + critical score.
function priceFor(g: any): number {
  const y = year(g.released)
  const mc = g.metacritic ?? Math.round((g.rating ?? 3) * 20)
  let base: number
  if (y >= 2024) base = 69.99
  else if (y >= 2021) base = 59.99
  else if (y >= 2018) base = 49.99
  else if (y >= 2015) base = 29.99
  else base = 19.99
  if (mc && mc < 75) base = Math.max(14.99, base - 20)
  if ((g.ratings_count ?? 0) < 300) base = Math.min(base, 24.99) // niche/indie
  return base
}

// Older + niche titles get deeper, deterministic discounts (populates Deals).
function discountFor(g: any): number {
  const y = year(g.released)
  const r = (g.id % 100) / 100
  const pick = (arr: number[]) => arr[Math.floor(r * arr.length)]
  if (y <= 2019) return pick([0, 20, 33, 50, 60, 70])
  if (y <= 2022) return pick([0, 0, 15, 25, 40])
  return pick([0, 0, 0, 10])
}

async function collectCandidates(existing: Set<string>, existingNorm: Set<string>): Promise<any[]> {
  const orderings = ['-added', '-rating', '-released', '-metacritic']
  const seen = new Set<string>()
  const seenNorm = new Set<string>()
  const out: any[] = []

  for (const ordering of orderings) {
    for (let page = 1; page <= 6 && out.length < TARGET * 2; page++) {
      const data = await rawgGet(
        `/games?parent_platforms=1,2,3,7&ordering=${ordering}&page_size=40&page=${page}&exclude_additions=true&metacritic=1,100`,
      ).catch(() => null)
      if (!data?.results?.length) break
      for (const g of data.results) {
        const slug = slugify(g.name)
        const norm = normTitle(g.name)
        if (!slug || seen.has(slug) || existing.has(slug)) continue
        if (seenNorm.has(norm) || existingNorm.has(norm)) continue // same game, different slug
        if (!/\/media\/games\//.test(g.background_image ?? '')) continue // needs real art
        seen.add(slug)
        seenNorm.add(norm)
        out.push({ ...g, _slug: slug })
      }
      await sleep(120)
    }
  }
  return out
}

async function main() {
  if (!hasRawgKey()) {
    console.error('\n  ✗ RAWG_API_KEY is not set. Add it to server/.env and retry.\n')
    process.exit(1)
  }
  process.stdout.write('  Validating RAWG key… ')
  if (!(await validateKey())) {
    console.error('rejected. Check server/.env.\n')
    process.exit(1)
  }
  console.log('ok.')

  const existingGames = await prisma.game.findMany({ select: { slug: true, title: true } })
  const existing = new Set(existingGames.map((g) => g.slug))
  const existingNorm = new Set(existingGames.map((g) => normTitle(g.title)))
  console.log(`  Catalog has ${existing.size} games. Fetching candidates from RAWG…`)

  const candidates = (await collectCandidates(existing, existingNorm)).slice(0, TARGET)
  console.log(`  Importing ${candidates.length} new games…\n`)

  // Cache of category slug -> id (upsert on demand).
  const catCache = new Map<string, string>()
  const ensureCategory = async (name: string): Promise<string> => {
    const slug = slugify(name)
    if (catCache.has(slug)) return catCache.get(slug)!
    const cat = await prisma.category.upsert({
      where: { slug },
      create: { name, slug },
      update: {},
    })
    catCache.set(slug, cat.id)
    return cat.id
  }

  let ok = 0
  for (const g of candidates) {
    try {
      const slug: string = g._slug
      const detail = await rawgGet(`/games/${g.id}`).catch(() => ({}))

      const platforms = Array.from(
        new Set(
          ((g.parent_platforms ?? g.platforms ?? []) as any[])
            .map((p) => mapPlatform(p?.platform?.name ?? ''))
            .filter((x): x is string => Boolean(x)),
        ),
      )
      if (platforms.length === 0) platforms.push('PC')

      // Assets
      const dir = assetDir(slug)
      const coverOk = await downloadAsWebp(g.background_image, `${dir}/cover.webp`)
      if (!coverOk) {
        console.log(`  – ${g.name.slice(0, 40).padEnd(40)} cover download failed, skipped`)
        continue
      }
      await makeCoverThumb(slug)
      const heroUrl = detail.background_image_additional
      const heroOk = heroUrl ? await downloadAsWebp(heroUrl, `${dir}/hero.webp`) : false
      const shots: string[] = []
      const shotUrls = ((g.short_screenshots ?? []) as any[]).map((s) => s.image).filter(Boolean).slice(0, 4)
      for (let i = 0; i < shotUrls.length; i++) {
        if (await downloadAsWebp(shotUrls[i], `${dir}/screenshot-${i + 1}.webp`)) {
          shots.push(assetWebPath(slug, `screenshot-${i + 1}.webp`))
        }
      }

      const genres: string[] = ((detail.genres ?? g.genres ?? []) as any[]).map((x) => x.name).filter(Boolean)
      const price = priceFor(g)
      const discount = discountFor(g)
      const mc = typeof g.metacritic === 'number' ? g.metacritic : (detail.metacritic ?? null)
      const rating = Math.round((g.rating ?? 0) * 10) / 10
      const y = year(g.released)

      await prisma.game.create({
        data: {
          title: g.name,
          slug,
          description: (detail.description_raw ?? '').trim() || `${g.name} — available now on Endgame.`,
          shortDescription: (detail.description_raw ?? g.name).split('. ')[0].slice(0, 160),
          coverImage: assetWebPath(slug, 'cover.webp'),
          backgroundImage: heroOk ? assetWebPath(slug, 'hero.webp') : null,
          developer: ((detail.developers ?? []) as any[]).map((d) => d.name).join(', ') || 'Various',
          publisher: ((detail.publishers ?? []) as any[]).map((p) => p.name).join(', ') || 'Various',
          releaseDate: g.released ? new Date(g.released) : new Date(),
          genre: genres[0] ?? 'Action',
          platforms: platforms.join(','),
          price,
          discount,
          rating,
          reviewsCount: g.ratings_count ?? 0,
          metacritic: mc,
          esrbRating: detail.esrb_rating?.name ?? g.esrb_rating?.name ?? null,
          stock: 999,
          featured: (mc ?? 0) >= 88,
          trending: (g.ratings_count ?? 0) >= 3000,
          newRelease: y >= 2024,
          bestSeller: (mc ?? 0) >= 82 && (g.ratings_count ?? 0) >= 2000,
          flashDeal: discount >= 40,
          screenshots: { create: shots.map((url) => ({ url })) },
          categories: {
            create: await Promise.all(
              genres.slice(0, 3).map(async (name) => ({ category: { connect: { id: await ensureCategory(name) } } })),
            ),
          },
        },
      })

      ok++
      console.log(`  ✓ ${g.name.slice(0, 40).padEnd(40)} $${price}${discount ? ` -${discount}%` : ''} · ${platforms.join('/')}`)
      await sleep(140)
    } catch (err) {
      console.log(`  ! ${String(g.name).slice(0, 40).padEnd(40)} ${(err as Error).message}`)
    }
  }

  const total = await prisma.game.count()
  console.log(`\n  Done: added ${ok} games. Catalog now has ${total} titles.\n`)
}

main()
  .catch((e) => {
    console.error('Expansion failed:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
