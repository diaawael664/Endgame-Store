import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap } from 'lucide-react'

// ============================================================
//  SALE CONFIG — tweak to reuse this banner for any promotion.
//  theme: 'nebula' (default, matches the site) | 'inferno' | 'voltage'
// ============================================================
const SALE = {
  kicker: 'Limited time · Digital only',
  line1: 'Summer',
  line2: 'Mega Sale',
  discount: 80,
  cta: 'Shop the sale',
  href: '/deals',
  endsAt: '2026-08-31T23:59:59',
  theme: 'nebula' as ThemeName,
}

type ThemeName = 'nebula' | 'inferno' | 'voltage'
const THEMES: Record<ThemeName, { a: string; b: string; c: string }> = {
  nebula: { a: '#e11d48', b: '#8b5cf6', c: '#22d3ee' },
  inferno: { a: '#ff9a3d', b: '#ff2d55', c: '#ff5f6d' },
  voltage: { a: '#a3e635', b: '#22d3ee', c: '#8b5cf6' },
}

function useCountdown(iso: string) {
  const target = new Date(iso).getTime()
  const calc = () => {
    const diff = Math.max(0, target - Date.now())
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff % 86400000) / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso])
  return t
}

const pad = (n: number) => String(n).padStart(2, '0')

export default function SaleBanner() {
  const c = THEMES[SALE.theme]
  const { d, h, m, s } = useCountdown(SALE.endsAt)

  const cssVars = {
    ['--a' as string]: c.a,
    ['--b' as string]: c.b,
    ['--c' as string]: c.c,
  } as React.CSSProperties

  return (
    <section
      style={cssVars}
      className="relative isolate overflow-hidden bg-ink-950"
      aria-label="Summer Mega Sale — up to 80% off"
    >
      {/* Lighting */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full opacity-50 blur-3xl [background:var(--a)] mix-blend-screen" />
      <div className="pointer-events-none absolute -bottom-52 -right-40 h-[34rem] w-[34rem] rounded-full opacity-50 blur-3xl [background:var(--b)] mix-blend-screen" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 h-72 w-72 rounded-full opacity-30 blur-3xl [background:var(--c)] mix-blend-screen" />
      {/* Streaks */}
      <div className="pointer-events-none absolute inset-0 opacity-60 [background:repeating-linear-gradient(115deg,transparent_0_70px,rgba(255,255,255,0.03)_70px_72px)]" />
      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.10] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.1fr_1fr] md:py-16 lg:px-8">
        {/* Left: copy */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/75 backdrop-blur-sm">
            <Zap className="h-3.5 w-3.5" style={{ color: c.a }} />
            {SALE.kicker}
          </span>

          <h2 className="mt-5 font-podium text-5xl font-bold uppercase leading-[0.88] tracking-tight text-white sm:text-6xl lg:text-7xl">
            <span className="block">{SALE.line1}</span>
            <span
              className="block bg-clip-text text-transparent"
              style={{ backgroundImage: `linear-gradient(100deg, ${c.a}, ${c.b} 55%, ${c.c})` }}
            >
              {SALE.line2}
            </span>
          </h2>

          {/* Countdown */}
          <div className="mt-6 flex gap-2.5">
            {[
              { v: d, k: 'Days' },
              { v: h, k: 'Hrs' },
              { v: m, k: 'Min' },
              { v: s, k: 'Sec' },
            ].map((u) => (
              <div
                key={u.k}
                className="min-w-[62px] rounded-lg border border-white/12 bg-white/5 px-2 py-2 text-center backdrop-blur-sm"
              >
                <div className="font-inter text-2xl font-extrabold tabular-nums text-white sm:text-3xl">
                  {pad(u.v)}
                </div>
                <div className="mt-0.5 text-[9px] uppercase tracking-[0.2em] text-white/50">{u.k}</div>
              </div>
            ))}
          </div>

          <Link
            to={SALE.href}
            className="group mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold uppercase tracking-widest text-ink-950 shadow-glow transition-transform hover:scale-[1.03]"
            style={{ backgroundImage: `linear-gradient(100deg, ${c.a}, ${c.b})` }}
          >
            {SALE.cta}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Right: discount hero */}
        <div className="flex select-none flex-col items-center md:items-end">
          <span className="text-sm font-extrabold uppercase tracking-[0.5em] text-white/80">Up to</span>
          <div className="flex items-start leading-none">
            <span
              className="font-podium text-[7rem] font-bold leading-[0.8] tracking-tight text-transparent sm:text-[9rem] lg:text-[11rem]"
              style={{
                backgroundImage: `linear-gradient(180deg, #fff 25%, ${c.a} 80%, ${c.b})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                filter: `drop-shadow(0 0 40px ${c.a}66)`,
              }}
            >
              {SALE.discount}
            </span>
            {/* Inter (not the PODIUM demo font, whose % is a watermark glyph) */}
            <span
              className="mt-3 font-inter text-5xl font-black sm:text-6xl lg:text-7xl"
              style={{ color: c.c, filter: `drop-shadow(0 0 22px ${c.c})` }}
            >
              %
            </span>
          </div>
          <span className="-mt-2 font-podium text-4xl font-bold uppercase tracking-[0.15em] text-white sm:text-5xl">
            Off
          </span>
        </div>
      </div>
    </section>
  )
}
