import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { env } from '../config/env'

// RAWG.io client + local asset pipeline.
//   • Every unique title is fetched from RAWG at most once (JSON disk cache).
//   • Images are downloaded and re-encoded to optimized WebP, saved under
//     public/images/games/<slug>/ as cover.webp, hero.webp, screenshot-N.webp.

const RAWG_BASE = 'https://api.rawg.io/api'
const CACHE_DIR = path.join(process.cwd(), 'cache', 'rawg')
// server cwd is vanguard/server → the Vite public dir is one level up.
export const PUBLIC_GAMES_DIR = path.resolve(process.cwd(), '..', 'public', 'images', 'games')

const MAX_SCREENSHOTS = 4
const IMG_MAX_WIDTH = 1920
const WEBP_QUALITY = 82

export interface RawgGame {
  rawgId: number | null
  name: string | null
  coverUrl: string | null // background_image
  heroUrl: string | null // background_image_additional
  screenshotUrls: string[]
  rating: number // 0–5
  ratingsCount: number
  metacritic: number | null
  esrb: string | null
  genres: string[]
  platforms: string[] // mapped to PC | PlayStation | Xbox | Nintendo
  developers: string[]
  publishers: string[]
  released: string | null
  description: string | null
  notFound?: boolean
}

const EMPTY: RawgGame = {
  rawgId: null,
  name: null,
  coverUrl: null,
  heroUrl: null,
  screenshotUrls: [],
  rating: 0,
  ratingsCount: 0,
  metacritic: null,
  esrb: null,
  genres: [],
  platforms: [],
  developers: [],
  publishers: [],
  released: null,
  description: null,
  notFound: true,
}

export const hasRawgKey = () => {
  const k = env.RAWG_API_KEY.trim()
  return k.length > 0 && k !== 'your_key_here'
}

/** Lightweight preflight so we never mutate the DB with an invalid key. */
export async function validateKey(): Promise<boolean> {
  if (!hasRawgKey()) return false
  try {
    const res = await fetch(`${RAWG_BASE}/platforms?key=${env.RAWG_API_KEY}&page_size=1`)
    return res.ok
  } catch {
    return false
  }
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\((?:19|20)\d{2}\)/g, ' ') // drop "(2018)"-style year suffixes
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|a|an)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()

// A real RAWG game entry serves art from /media/games/; stubs/duplicates use a
// screenshot or nothing. Used to rank matches.
const hasGameArt = (r: any): boolean => /\/media\/games\//.test(r?.background_image ?? '')

const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

const cacheFile = (title: string) => path.join(CACHE_DIR, `${slugify(title)}.json`)

const readCache = (title: string): RawgGame | null => {
  const file = cacheFile(title)
  if (!fs.existsSync(file)) return null
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as RawgGame
  } catch {
    return null
  }
}

const writeCache = (title: string, data: RawgGame) => {
  ensureDir(CACHE_DIR)
  fs.writeFileSync(cacheFile(title), JSON.stringify(data, null, 2))
}

// Map RAWG platform family names onto the four we filter on in the catalog.
const mapPlatform = (name: string): string | null => {
  const n = name.toLowerCase()
  if (n.includes('playstation')) return 'PlayStation'
  if (n.includes('xbox')) return 'Xbox'
  if (n.includes('nintendo')) return 'Nintendo'
  if (n.includes('pc') || n.includes('windows') || n.includes('linux') || n.includes('mac')) return 'PC'
  return null
}

async function rawgFetch(pathAndQuery: string): Promise<any> {
  const sep = pathAndQuery.includes('?') ? '&' : '?'
  const res = await fetch(`${RAWG_BASE}${pathAndQuery}${sep}key=${env.RAWG_API_KEY}`)
  if (!res.ok) throw new Error(`RAWG ${res.status} for ${pathAndQuery.split('?')[0]}`)
  return res.json()
}

/** Reusable authenticated RAWG GET (for scripts that page through lists). */
export const rawgGet = (pathAndQuery: string) => rawgFetch(pathAndQuery)

/**
 * Look up a game by title. Returns cached data when available, otherwise queries
 * RAWG (search → best match → full detail + screenshots), caches, and returns it.
 */
export async function fetchGameData(title: string, opts: { force?: boolean } = {}): Promise<RawgGame> {
  if (!opts.force) {
    const cached = readCache(title)
    if (cached) return cached
  }
  if (!hasRawgKey()) throw new Error('RAWG_API_KEY is not set')

  const search = await rawgFetch(
    `/games?search=${encodeURIComponent(title)}&search_precise=true&page_size=5`,
  )
  const results: any[] = search?.results ?? []
  if (results.length === 0) {
    writeCache(title, EMPTY)
    return EMPTY
  }

  const target = normalize(title)
  // Score every candidate so junk/duplicate entries (e.g. a stub "God Of War"
  // with 1 rating and a 100×100 screenshot) never beat the real game.
  const score = (r: any): [number, number, number] => {
    const n = normalize(r.name)
    const nameScore = n === target ? 3 : n.includes(target) || target.includes(n) ? 2 : 1
    return [nameScore, hasGameArt(r) ? 1 : 0, r.ratings_count ?? 0]
  }
  const cmp = (a: [number, number, number], b: [number, number, number]) =>
    b[0] - a[0] || b[1] - a[1] || b[2] - a[2]
  const match = [...results].sort((a, b) => cmp(score(a), score(b)))[0]

  const [detail, shots] = await Promise.all([
    rawgFetch(`/games/${match.id}`),
    rawgFetch(`/games/${match.id}/screenshots?page_size=8`).catch(() => ({ results: [] })),
  ])

  const platforms = Array.from(
    new Set(
      ((detail.platforms ?? []) as any[])
        .map((p) => mapPlatform(p?.platform?.name ?? ''))
        .filter((x): x is string => Boolean(x)),
    ),
  )

  const data: RawgGame = {
    rawgId: match.id,
    name: detail.name ?? match.name ?? null,
    coverUrl: detail.background_image ?? match.background_image ?? null,
    heroUrl: detail.background_image_additional ?? null,
    screenshotUrls: ((shots.results ?? []) as any[])
      .map((s) => s.image)
      .filter(Boolean)
      .slice(0, MAX_SCREENSHOTS),
    rating: typeof detail.rating === 'number' ? detail.rating : match.rating ?? 0,
    ratingsCount: detail.ratings_count ?? match.ratings_count ?? 0,
    metacritic: typeof detail.metacritic === 'number' ? detail.metacritic : null,
    esrb: detail.esrb_rating?.name ?? null,
    genres: ((detail.genres ?? []) as any[]).map((g) => g.name).filter(Boolean),
    platforms,
    developers: ((detail.developers ?? []) as any[]).map((d) => d.name).filter(Boolean),
    publishers: ((detail.publishers ?? []) as any[]).map((p) => p.name).filter(Boolean),
    released: detail.released ?? match.released ?? null,
    description: (detail.description_raw ?? '').trim() || null,
  }

  writeCache(title, data)
  return data
}

/**
 * Download an image and re-encode it to optimized WebP at `destPath`.
 * Large images are capped at IMG_MAX_WIDTH; smaller ones are never upscaled.
 * Returns true on success.
 */
export async function downloadAsWebp(url: string, destPath: string): Promise<boolean> {
  try {
    const res = await fetch(url)
    if (!res.ok) return false
    const buf = Buffer.from(await res.arrayBuffer())
    ensureDir(path.dirname(destPath))
    await sharp(buf)
      .resize({ width: IMG_MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toFile(destPath)
    return true
  } catch {
    return false
  }
}

/** Web path (as served by Vite/Express) for a game's local asset. */
export const assetWebPath = (slug: string, file: string) => `/images/games/${slug}/${file}`
/** Filesystem path for a game's local asset directory. */
export const assetDir = (slug: string) => path.join(PUBLIC_GAMES_DIR, slug)

/** Generate a card-sized thumbnail (cover-sm.webp, 640px) from cover.webp. */
export async function makeCoverThumb(slug: string): Promise<boolean> {
  const cover = path.join(assetDir(slug), 'cover.webp')
  if (!fs.existsSync(cover)) return false
  try {
    await sharp(cover)
      .resize({ width: 640, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(assetDir(slug), 'cover-sm.webp'))
    return true
  } catch {
    return false
  }
}
