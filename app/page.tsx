import { pageMeta, HOME_TITLE, HOME_DESCRIPTION } from '@/lib/og/pages'
import { Navbar } from '@/components/nav/navbar'
import { Footer } from '@/components/nav/footer'
import { getLaunchFlags, isFeatureEnabled } from '@/lib/flags'
import { isHomepageV2Enabled } from '@/lib/home/v2-flag'
import { HomeV2Page } from '@/components/home/v2/page-shell'
import { TRIAL_FLAG, TRIAL_NOTE } from '@/lib/trial/copy'
import { HERO_TOOL_ID, getTool, toolsInRow, mainAndOtherTools } from '@/tools/registry'
import { ToolRow } from '@/components/showcase/tool-row'
import { Hero } from '@/components/showcase/hero'
import { toolCard } from '@/components/showcase/cards'
import { FreeToolsStrip } from '@/components/home/free-tools-strip'
import { ToolPicker } from '@/components/home/tool-picker'
import { Examples } from '@/components/home/examples'
import { WhyThis } from '@/components/home/why'
import { SocialProofSlot } from '@/components/home/social-proof'
import { UpdatesSignup } from '@/components/home/updates-signup'
import { HOME_PRICE_LINE } from '@/lib/home/pricing-line'
import { TrustLine } from '@/components/trust-line'

import { ldHtml, organizationLd, websiteLd } from '@/lib/seo/schema'
export const metadata = pageMeta({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: '/', absoluteTitle: true })

// Runtime launch flags (feature_flags) are re-read at most once a minute.
export const revalidate = 60

export default async function Home() {
  const flags = await getLaunchFlags()
  const trial = await isFeatureEnabled(TRIAL_FLAG)
  // Job-based homepage (PR 6): only when the GLOBAL homepage_v2 flag is on. Off = the page below, unchanged.
  if (await isHomepageV2Enabled()) return <HomeV2Page flags={flags} trial={trial} />
  const hero = getTool(HERO_TOOL_ID)!
  const { main, rest } = mainAndOtherTools(flags)
  const cards = (row: 'all' | 'coaches' | 'creators' | 'everyone') => (row === 'all' ? rest : toolsInRow(row, flags)).map((t) => toolCard(t))
  const lead = main.map((t) => t.name.toLowerCase())
  const leadText = lead.length >= 2 ? `${lead.slice(0, -1).join(', ')} and ${lead[lead.length - 1]}` : 'Funnels, invoices, booking'
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldHtml([organizationLd(), websiteLd()]) }} />
      <Navbar />
      <main className="flex-1">
        <Hero
          art={hero.id}
          eyebrow="SaaS Nation · Software as a Service"
          title="Simple online software tools for small business"
          text={`${leadText.charAt(0).toUpperCase()}${leadText.slice(1)}, plus more. Pick one tool or get them all.`}
          colors={hero.showcase.colors}
          shot={hero.showcase.shot}
          primary={{ href: '/pricing', label: 'See pricing' }}
          primaryIcon={false}
        >
          <FreeToolsStrip />
          <p className="mt-6 text-sm font-semibold text-zinc-200" data-price-line>{HOME_PRICE_LINE}</p>
          {trial && <p data-trial-note className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">{TRIAL_NOTE}</p>}
        </Hero>
        {main.length > 0 && <div className="relative z-10 pt-2" data-main-tools><ToolRow id="main" title="Main tools" cards={main.map((t) => toolCard(t))} /></div>}
        <ToolPicker rows={{ all: cards('all'), coaches: cards('coaches'), creators: cards('creators'), everyone: cards('everyone') }} />
        <Examples />
        <WhyThis />
        <TrustLine className="px-4 py-8" />
        <SocialProofSlot />
        <UpdatesSignup />
      </main>
      <Footer />
    </div>
  )
}

