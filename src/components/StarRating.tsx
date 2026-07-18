import { Star } from 'lucide-react'

export default function StarRating({
  rating,
  size = 14,
  showValue = true,
}: {
  rating: number
  size?: number
  showValue?: boolean
}) {
  const rounded = Math.round(rating)
  return (
    <div className="flex items-center gap-1" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
      <div className="flex" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            style={{ width: size, height: size }}
            className={i < rounded ? 'fill-amber-400 text-amber-400' : 'text-ink-600'}
          />
        ))}
      </div>
      {showValue && <span className="text-xs font-medium text-white/70">{rating.toFixed(1)}</span>}
    </div>
  )
}
