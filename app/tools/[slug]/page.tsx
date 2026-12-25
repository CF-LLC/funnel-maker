import { pageMeta } from '@/lib/og/pages'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LandingShell } from '@/components/landing/landing-shell'
import { ACCESS_LINE, COMPARES, LANDINGS, comparePath, getLanding, landingPath } from '@/lib/landing/registry'
import { softwareAppLd } from '@/lib/seo/schema'
import { FREE_TEMPLATES, freeTemplatePath } from '@/lib/landing/free-templates'
import { isFeatureEnabled } from '@/lib/flags'
import { TRIAL_FAQ, TRIAL_FLAG, TRIAL_NOTE } from '@/lib/trial/copy'

export const dynamicParams = false
export const revalidate = 60
export function generateStaticParams() {
  return LANDINGS.map((l) => ({ slug: l.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = getLanding((await params).slug)
  if (!l) return {}
  return pageMeta({ title: l.title, description: l.description, path: landingPath(l.slug) })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const l = getLanding((await params).slug)
  if (!l) notFound()
  const trial = await isFeatureEnabled(TRIAL_FLAG).catch(() => false)
  const others = LANDINGS.filter((o) => o.slug !== l.slug)
  const faqs = [...l.faqs, ...(trial ? [{ q: TRIAL_FAQ[0], a: TRIAL_FAQ[1] }] : [])]
  const priceLine = l.tool === 'Link-in-bio' ? 'Included with any paid plan.' : `${l.tool} is $12/mo or $99/yr on its own, or included in All Access at $29/mo or $249/yr.`
  return (
    <LandingShell eyebrow={`SaaS Nation ${l.tool}`} h1={l.h1} description={l.description} colors={l.colors} faqs={faqs} crumbs={[{ name: 'Home', path: '/' }, { name: 'Tools', path: '/pricing' }, { name: l.h1, path: landingPath(l.slug) }]} ld={[softwareAppLd({ name: `SaaS Nation ${l.tool}`, description: l.description, path: landingPath(l.slug), includedOnly: l.tool === 'Link-in-bio' })]} primaryHref={trial ? '/auth/register' : '/pricing'} primaryLabel={trial ? 'Start 7-day free trial' : 'See pricing'}>
      {l.audience ? <p>{l.audience}</p> : null}
      <h2>What you get</h2>
      <ul>{l.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <h2>Price</h2>
      <p>{priceLine} {trial ? TRIAL_NOTE : ACCESS_LINE} <Link href="/pricing" className="underline">See pricing</Link>.</p>
      <div className="flex flex-wrap gap-3" data-tool-cta>
        {trial ? <Link href="/auth/register" className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500">Start 7-day free trial</Link> : null}
        <Link href="/pricing" className="rounded-full border border-white/15 px-5 py-2 text-sm font-semibold hover:border-white/40">See pricing</Link>
      </div>
      {FREE_TEMPLATES.filter((t) => t.landing === l.slug).map((t) => <p key={t.slug} data-free-template>Free template: <Link href={freeTemplatePath(t.slug)} className="underline">{t.h1}</Link> (copy and paste, no signup).</p>)}
      <h2>Other SaaS Nation tools</h2>
      <ul>{others.map((o) => <li key={o.slug}><Link href={landingPath(o.slug)} className="underline">{o.h1}</Link></li>)}</ul>
      {COMPARES.some((c) => c.links.some(([s]) => s === l.slug)) && <><h2>Comparisons</h2><ul>{COMPARES.filter((c) => c.links.some(([s]) => s === l.slug)).map((c) => <li key={c.slug}><Link href={comparePath(c.slug)} className="underline">{c.h1}</Link></li>)}</ul></>}
    </LandingShell>
  )
}
