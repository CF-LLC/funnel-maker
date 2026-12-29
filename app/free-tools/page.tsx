import { pageMeta, FREE_TOOLS_DESCRIPTION } from '@/lib/og/pages'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/nav/navbar'
import { Footer } from '@/components/nav/footer'
import { FreeToolsGrid } from '@/components/free-tools/free-tools-grid'
import { isTaxPromoActive } from '@/lib/free-tools/seasonal'

export const metadata: Metadata = pageMeta({ title: 'Free Tools – No Signup, Browser-Only (software as a service)', description: FREE_TOOLS_DESCRIPTION, path: '/free-tools' })

// Check the date on every request so the seasonal feature expires without a redeploy.
export const dynamic = 'force-dynamic'

export default function FreeToolsIndex() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-white/5">
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 90% at 20% 0%, rgba(124,58,237,0.35), transparent 70%), radial-gradient(50% 80% at 85% 20%, rgba(219,39,119,0.25), transparent 70%)' }} />
          <div className="container relative mx-auto px-4 py-14 sm:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-violet-300">Free · No signup</p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">Free tools</h1>
            <p className="mt-4 max-w-2xl text-zinc-300">Small, fast tools that run in your browser. No account, no pop-ups, and nothing you type is stored.</p>
          </div>
        </section>
        <FreeToolsGrid initialTaxPromo={isTaxPromoActive()} />
<section className="container mx-auto max-w-3xl px-4 pb-12">
          <h2 className="mb-4 text-2xl font-bold">FAQ</h2>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10">
            <details className="group p-4"><summary className="cursor-pointer font-semibold">{'Does SaaS Nation have free tools?'}</summary><p className="mt-2 text-sm text-zinc-400">{'Yes: an invoice generator, hourly rate calculator, tax set-aside calculator, UTM builder, QR code generator, email signature generator and late invoice kit. No signup, nothing stored.'}</p></details>
          </div>
        </section>
        <p className="container mx-auto px-4 pb-12 text-sm text-zinc-400">Looking for how-tos? Read our <Link href="/guides" className="font-semibold text-violet-300 hover:text-white">guides for freelancers</Link>.</p>
      </main>
      <Footer />
    </div>
  )
}
