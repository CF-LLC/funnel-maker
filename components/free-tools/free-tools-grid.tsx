'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarDays } from 'lucide-react'
import { FREE_TOOLS, freeToolPath } from '@/lib/free-tools/registry'
import { TAX_PROMO_ENDS_AT, TAX_TOOL_SLUG, TAX_GUIDE_PATH, isTaxPromoActive } from '@/lib/free-tools/seasonal'

export function FreeToolsGrid({ initialTaxPromo }: { initialTaxPromo: boolean }) {
  const [featured, setFeatured] = useState(initialTaxPromo)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const check = () => {
      if (timer) clearTimeout(timer)
      const active = isTaxPromoActive()
      setFeatured(active && initialTaxPromo)
      if (active && initialTaxPromo) {
        timer = setTimeout(check, Math.min(TAX_PROMO_ENDS_AT - Date.now() + 50, 2_147_000_000))
      }
    }
    check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    return () => {
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
  }, [initialTaxPromo])

  const tax = FREE_TOOLS.find((t) => t.slug === TAX_TOOL_SLUG)
  const show = featured && !!tax
  const tools = show ? FREE_TOOLS.filter((t) => t.slug !== TAX_TOOL_SLUG) : FREE_TOOLS

  return (
    <div className="container mx-auto px-4 py-10">
      {show && tax && (
        <section aria-labelledby="featured-tax-title" data-testid="featured-tax-calculator" className="relative mb-5 overflow-hidden rounded-2xl border border-amber-300/30 bg-gradient-to-br from-amber-700/30 via-zinc-900 to-emerald-800/30 p-6 shadow-2xl sm:p-8 lg:p-10">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                <span className="rounded-full bg-violet-500/20 px-3 py-1 text-violet-200 ring-1 ring-violet-300/30">Featured tool</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1 text-amber-200 ring-1 ring-amber-300/25"><CalendarDays aria-hidden className="h-3.5 w-3.5" /> Due January 15, 2027</span>
              </div>
              <h2 id="featured-tax-title" className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Tax set-aside calculator</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-200">Q4 estimated taxes for 2026 are due Friday, January 15, 2027. Estimate your self-employment, federal and state tax, and see how much to set aside.</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href={freeToolPath(tax.slug)} className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white px-6 py-2 text-sm font-bold text-black transition hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Open tax calculator →</Link>
                <Link href={TAX_GUIDE_PATH} className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/20 bg-black/20 px-6 py-2 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Read the Jan 15 tax guide</Link>
              </div>
            </div>
            <div aria-hidden className="hidden w-44 shrink-0 -rotate-3 rounded-2xl border border-white/15 bg-zinc-950/60 p-3 text-center shadow-xl md:block">
              <div className="rounded-xl bg-gradient-to-r from-amber-600 to-emerald-700 py-2 text-sm font-bold uppercase tracking-[0.2em] text-white">January</div>
              <div className="py-3 text-7xl font-extrabold tracking-tight text-white">15</div>
              <div className="border-t border-white/10 pt-3 text-xs font-medium text-zinc-300">2026 Q4 taxes · 2027</div>
            </div>
          </div>
        </section>
      )}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.slug} href={freeToolPath(t.slug)} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-xl transition hover:-translate-y-1 hover:border-white/25">
              <div className="relative h-40 overflow-hidden" style={{ background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})` }}>
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent" />
                <span aria-hidden className="absolute bottom-3 left-4 text-5xl drop-shadow-lg transition group-hover:scale-110">{t.emoji}</span>
                <span className="absolute right-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Free</span>
              </div>
              <div className="p-5">
                <h2 className="text-lg font-bold">{t.name}</h2>
                <p className="mt-1 text-sm text-zinc-400">{t.blurb}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-violet-300 group-hover:text-white">Open tool →</span>
              </div>
            </Link>
          ))}
        </div>
    </div>
  )
}
