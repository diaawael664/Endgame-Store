import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Star } from 'lucide-react'
import type { Review } from '../types'
import { addReview, ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import StarRating from './StarRating'
import { formatDate } from '../lib/format'

export default function Reviews({
  slug,
  reviews,
  onSubmitted,
}: {
  slug: string
  reviews: Review[]
  onSubmitted: () => void
}) {
  const { user } = useAuth()
  const myReview = user ? reviews.find((r) => r.user.id === user.id) : undefined

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h2 className="mb-5 font-podium text-2xl font-bold uppercase tracking-wide text-white">
        Player reviews
        <span className="ml-2 font-inter text-base font-normal normal-case text-white/40">
          {reviews.length}
        </span>
      </h2>

      {/* Write / update form */}
      {user ? (
        <ReviewForm slug={slug} existing={myReview} onSubmitted={onSubmitted} />
      ) : (
        <div className="mb-8 rounded-xl border border-white/10 bg-ink-800 p-5 text-sm text-white/60">
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Log in
          </Link>{' '}
          to write a review.
        </div>
      )}

      {/* List */}
      {reviews.length === 0 ? (
        <p className="text-sm text-white/50">No reviews yet — be the first to share your thoughts.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <article key={r.id} className="rounded-xl border border-white/10 bg-ink-800 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/20 text-xs font-bold text-brand">
                  {r.user.name
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{r.user.name}</div>
                  <div className="text-xs text-white/40">{formatDate(r.createdAt)}</div>
                </div>
                <div className="ml-auto">
                  <StarRating rating={r.rating} showValue={false} />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/70">{r.comment}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function ReviewForm({
  slug,
  existing,
  onSubmitted,
}: {
  slug: string
  existing?: Review
  onSubmitted: () => void
}) {
  const [rating, setRating] = useState(existing?.rating ?? 0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState(existing?.comment ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (rating < 1) return setError('Please pick a star rating.')
    if (comment.trim().length < 3) return setError('Please write a few words.')
    setBusy(true)
    try {
      await addReview(slug, { rating, comment: comment.trim() })
      onSubmitted()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit your review.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mb-8 rounded-xl border border-white/10 bg-ink-800 p-5">
      <div className="mb-3 flex items-center gap-3">
        <span className="text-sm font-medium text-white/80">
          {existing ? 'Update your review' : 'Write a review'}
        </span>
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className="p-0.5"
            >
              <Star
                className={`h-5 w-5 ${
                  n <= (hover || rating) ? 'fill-amber-400 text-amber-400' : 'text-ink-600'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        placeholder="Share what you thought of this game…"
        className="w-full rounded-lg border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
      />

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {existing ? 'Update review' : 'Submit review'}
      </button>
    </form>
  )
}
