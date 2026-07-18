import { useEffect, useState } from 'react'
import type { Game, Pagination } from '../types'
import { listGames } from '../lib/api'
import GameCard from '../components/GameCard'
import PageHeader from '../components/PageHeader'
import { CardSkeleton, ErrorState } from '../components/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const LIMIT = 24

export default function NewReleases() {
  useDocumentTitle('New Releases')
  const [games, setGames] = useState<Game[] | null>(null)
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const load = (page: number) => {
    setError(null)
    if (page === 1) setGames(null)
    else setLoadingMore(true)
    listGames({ sort: 'newest', page, limit: LIMIT })
      .then((res) => {
        setGames((prev) => (page === 1 || !prev ? res.data : [...prev, ...res.data]))
        setPagination(res.pagination)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingMore(false))
  }
  useEffect(() => load(1), [])

  return (
    <div>
      <PageHeader
        eyebrow="Fresh arrivals"
        title="New Releases"
        subtitle="The latest games to hit the store, sorted by release date."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error && <ErrorState message={error} onRetry={() => load(1)} />}
        {!error && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {games === null
                ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
                : games.map((g) => <GameCard key={g.id} game={g} />)}
            </div>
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
    </div>
  )
}
