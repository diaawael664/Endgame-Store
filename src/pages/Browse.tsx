import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import type { Category, Game, Pagination } from '../types'
import { listGames, listCategories, type GameQuery } from '../lib/api'
import GameCard from '../components/GameCard'
import { CardSkeleton, ErrorState } from '../components/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const PLATFORMS = ['All', 'PC', 'PlayStation', 'Xbox', 'Nintendo']

const SORTS: { value: NonNullable<GameQuery['sort']>; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'title', label: 'A–Z' },
]

const LIMIT = 24

export default function Browse() {
  useDocumentTitle(
    'Browse',
    'Search and filter the full Endgame catalog by platform, genre and price — PC, PlayStation, Xbox and Nintendo games with instant delivery.',
  )
  const [params, setParams] = useSearchParams()

  const search = params.get('q') ?? ''
  const platform = params.get('platform') ?? 'All'
  const category = params.get('category') ?? ''
  const sort = (params.get('sort') as GameQuery['sort']) ?? 'newest'
  const onSale = params.get('onSale') === 'true'

  const [games, setGames] = useState<Game[] | null>(null)
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  // Local, debounced search box so we don't refetch on every keystroke.
  const [searchInput, setSearchInput] = useState(search)
  useEffect(() => setSearchInput(search), [search])

  useEffect(() => {
    listCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]))
  }, [])

  // Update a single URL param (and reset paging).
  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'All') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const onSearchChange = (v: string) => {
    setSearchInput(v)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setParam('q', v.trim() || null), 350)
  }

  const query = useMemo<GameQuery>(
    () => ({
      search: search || undefined,
      platform: platform !== 'All' ? platform : undefined,
      category: category || undefined,
      sort: sort || undefined,
      onSale: onSale || undefined,
    }),
    [search, platform, category, sort, onSale],
  )

  const load = (page: number) => {
    setError(null)
    if (page === 1) setGames(null)
    else setLoadingMore(true)
    listGames({ ...query, page, limit: LIMIT })
      .then((res) => {
        setGames((prev) => (page === 1 || !prev ? res.data : [...prev, ...res.data]))
        setPagination(res.pagination)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingMore(false))
  }

  useEffect(() => {
    load(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const hasFilters = Boolean(search || platform !== 'All' || category || onSale)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-podium text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl">
          Browse the store
        </h1>
        <p className="mt-2 text-sm text-white/50">
          {pagination ? `${pagination.total} title${pagination.total === 1 ? '' : 's'}` : 'Loading catalog…'}
        </p>
      </div>

      {/* Controls */}
      <div className="mb-8 space-y-4">
        {/* Search + sort */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search games, studios, genres…"
              aria-label="Search the catalog"
              className="w-full rounded-lg border border-white/10 bg-ink-800 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/40 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setParam('sort', e.target.value)}
            aria-label="Sort games"
            className="rounded-lg border border-white/10 bg-ink-800 px-3 py-2.5 text-sm text-white focus:border-brand focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                Sort: {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Platform tabs */}
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => {
            const active = platform === p
            return (
              <button
                key={p}
                type="button"
                onClick={() => setParam('platform', p)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand text-white'
                    : 'border border-white/10 bg-ink-800 text-white/60 hover:text-white'
                }`}
              >
                {p}
              </button>
            )
          })}
        </div>

        {/* Genre + on-sale + clear */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setParam('category', e.target.value)}
            aria-label="Filter by genre"
            className="rounded-lg border border-white/10 bg-ink-800 px-3 py-2 text-sm text-white focus:border-brand focus:outline-none"
          >
            <option value="">All genres</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name} ({c.gameCount})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setParam('onSale', onSale ? null : 'true')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              onSale ? 'bg-brand text-white' : 'border border-white/10 bg-ink-800 text-white/60 hover:text-white'
            }`}
          >
            On sale
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="inline-flex items-center gap-1 px-2 py-2 text-sm text-white/50 hover:text-white"
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={() => load(1)} />}

      {!error && (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {games === null
              ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
              : games.map((g) => <GameCard key={g.id} game={g} />)}
          </div>

          {games && games.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-white/60">No games match your filters.</p>
              <button
                type="button"
                onClick={() => setParams({}, { replace: true })}
                className="mt-4 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Clear filters
              </button>
            </div>
          )}

          {pagination?.hasNext && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => load(pagination.page + 1)}
                disabled={loadingMore}
                className="rounded-lg border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:border-white/50 hover:bg-white/5 disabled:opacity-50"
              >
                {loadingMore ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
