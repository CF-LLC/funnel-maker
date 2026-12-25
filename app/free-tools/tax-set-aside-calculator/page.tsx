import { pageMeta } from '@/lib/og/pages'
import type { Metadata } from 'next'
import { FreeToolShell } from '@/components/free-tools/free-tool-shell'
import { TaxSetAsideCalculator } from '@/components/free-tools/tax-set-aside-calculator'
import { getFreeTool, freeToolPath } from '@/lib/free-tools/registry'

const tool = getFreeTool('tax-set-aside-calculator')!

export const metadata: Metadata = pageMeta({ title: tool.title, description: tool.description, path: freeToolPath(tool.slug) })

export default function Page() {
  return (
    <FreeToolShell tool={tool} note="Instant estimate in your browser. Nothing you type is stored or sent anywhere.">
      <TaxSetAsideCalculator />
    </FreeToolShell>
  )
}
