import { pageMeta } from '@/lib/og/pages'
import type { Metadata } from 'next'
import Link from 'next/link'
import { FreeToolShell } from '@/components/free-tools/free-tool-shell'
import { TaxSetAsideCalculator } from '@/components/free-tools/tax-set-aside-calculator'
import { TAX_GUIDE_PATH } from '@/lib/free-tools/seasonal'
import { getFreeTool, freeToolPath } from '@/lib/free-tools/registry'

const tool = getFreeTool('tax-set-aside-calculator')!

export const metadata: Metadata = pageMeta({ title: tool.title, description: tool.description, path: freeToolPath(tool.slug) })

export default function Page() {
  return (
    <FreeToolShell tool={tool} note="Instant estimate in your browser. Nothing you type is stored or sent anywhere.">
      <TaxSetAsideCalculator />
      <p className="mt-8 text-center text-sm text-zinc-300">Read the guide: <Link href={TAX_GUIDE_PATH} className="font-semibold text-violet-300 underline decoration-violet-400/50 underline-offset-4 hover:text-white">How much to set aside for your Jan 15 estimated tax payment</Link></p>
    </FreeToolShell>
  )
}
