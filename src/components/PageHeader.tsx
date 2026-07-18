// Consistent page header for content/catalog pages, matching the dark system.
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string
  title: string
  subtitle?: string
}) {
  return (
    <div className="border-b border-white/5 bg-gradient-to-b from-ink-900 to-ink-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand">
            {eyebrow}
          </p>
        )}
        <h1 className="font-podium text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        {subtitle && <p className="mt-3 max-w-2xl text-base text-white/60">{subtitle}</p>}
      </div>
    </div>
  )
}
