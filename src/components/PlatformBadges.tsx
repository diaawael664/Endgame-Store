// Compact platform abbreviations shown on cards; full labels used elsewhere.
const ABBR: Record<string, string> = {
  PlayStation: 'PS',
  Xbox: 'XBOX',
  Nintendo: 'NSW',
  PC: 'PC',
}

export default function PlatformBadges({ platforms }: { platforms: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {platforms.map((p) => (
        <span
          key={p}
          className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/70"
        >
          {ABBR[p] ?? p}
        </span>
      ))}
    </div>
  )
}
