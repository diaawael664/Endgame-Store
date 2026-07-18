import { useEffect, useMemo, useState } from 'react'

// Renders a game cover from its locally-downloaded RAWG asset, sized for context:
//   • grid   → cover-sm.webp (640px thumbnail) with a fallback to the full cover
//   • detail → cover.webp (full 1920px)
// The image fills its (aspect-ratio) container with object-cover/center so
// landscape art crops cleanly. A skeleton shows until it loads; if nothing
// loads, an original styled title card is shown — never a broken image.
export default function GameCover({
  title,
  coverImage,
  size = 'grid',
  className = '',
}: {
  title: string
  coverImage?: string | null
  size?: 'grid' | 'detail'
  className?: string
}) {
  // Candidate sources, tried in order.
  const candidates = useMemo(() => {
    if (!coverImage) return [] as string[]
    if (size === 'detail') return [coverImage]
    const sm = coverImage.replace('/cover.webp', '/cover-sm.webp')
    return sm !== coverImage ? [sm, coverImage] : [coverImage]
  }, [coverImage, size])

  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setIndex(0)
    setLoaded(false)
  }, [coverImage, size])

  if (candidates.length === 0 || index >= candidates.length) {
    return <Placeholder title={title} className={className} />
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink-700">
      {!loaded && <div className="absolute inset-0 animate-pulse bg-ink-700" />}
      <img
        src={candidates[index]}
        alt={`${title} cover art`}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false)
          setIndex((i) => i + 1)
        }}
        className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  )
}

// Original CSS-only placeholder — brand gradient wash + the game title.
function Placeholder({ title, className = '' }: { title: string; className?: string }) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-ink-700 via-ink-800 to-ink-950 p-4 ${className}`}
      aria-label={`${title} — cover art unavailable`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(circle_at_30%_20%,rgba(225,29,72,0.35),transparent_60%),radial-gradient(circle_at_75%_85%,rgba(139,92,246,0.3),transparent_55%)]" />
      <span className="relative text-center font-podium text-lg font-bold uppercase leading-tight tracking-wide text-white/90">
        {title}
      </span>
    </div>
  )
}
