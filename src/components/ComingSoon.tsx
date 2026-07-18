import { Rocket } from 'lucide-react'

// Featured "Coming Soon" section. The teaser is the standalone, reusable
// public/teaser.html embedded in a 16:9 frame and lazy-loaded, so it only
// starts animating once the visitor scrolls it into view.
export default function ComingSoon() {
  return (
    <section className="relative overflow-hidden border-y border-white/5 bg-ink-950 py-16 sm:py-20">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/70">
            <Rocket className="h-3.5 w-3.5 text-accent" />
            Coming Soon
          </span>
          <h2 className="mt-4 font-podium text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl">
            The next big drop
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/50">
            A first look at what's landing on Endgame next. Pre-orders open soon.
          </p>
        </div>

        <div className="mx-auto overflow-hidden rounded-2xl border border-white/10 shadow-card">
          <div className="relative aspect-video w-full bg-black">
            <iframe
              src="/teaser.html"
              title="Coming Soon — NOVA PROTOCOL cinematic teaser"
              loading="lazy"
              className="absolute inset-0 h-full w-full"
              style={{ border: 0 }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
