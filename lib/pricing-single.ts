import type { SoldKey } from '@/lib/plans'

// Main tools first (same order as MAIN_TOOL_IDS), then the rest.
const SINGLE: { id: Exclude<SoldKey, 'all'>; name: string }[] = [
  { id: 'dataremoval', name: 'Data Removal' }, { id: 'crm', name: 'Clients' },
  { id: 'emaillist', name: 'Email list' }, { id: 'downloads', name: 'Digital downloads' },
  { id: 'funnels', name: 'Funnels' }, { id: 'invoices', name: 'Invoices' }, { id: 'forms', name: 'Forms' },
  { id: 'proposals', name: 'Proposals' }, { id: 'testimonials', name: 'Testimonials' }, { id: 'booking', name: 'Booking' },
  { id: 'portal', name: 'Client portal' }, { id: 'changelog', name: 'Change log' }, { id: 'approvals', name: 'Approval link' },
  { id: 'time', name: 'Time tracking' },
  { id: 'expenses', name: 'Expenses' },
  { id: 'reports', name: 'Report kit' },
  { id: 'paid', name: 'Paid?' },
]

/** Pre-launch tools appear in the Single dropdown only when their launch flag (<id>_public / NEXT_PUBLIC_<ID>_ENABLED) is on. */
export const GATED: readonly string[] = ['crm', 'emaillist', 'downloads', 'portal', 'approvals', 'changelog', 'time', 'expenses', 'reports', 'paid']
/** Tools whose launch flag key differs from their id. */
const FLAG_OF: Partial<Record<string, string>> = { time: 'timetracking' }
export function singleTools(flags: Partial<Record<string, boolean>> = {}) {
  return SINGLE.filter((t) => !GATED.includes(t.id) || flags[FLAG_OF[t.id] || t.id])
}

/** Default Single Tool pick: Invoices is always sold on this plan and is the core client-work tool. */
export const DEFAULT_SINGLE_TOOL_ID: Exclude<SoldKey, 'all'> = 'invoices'
export function defaultSingleToolId(flags: Partial<Record<string, boolean>> = {}): Exclude<SoldKey, 'all'> {
  const tools = singleTools(flags)
  return (tools.find((t) => t.id === DEFAULT_SINGLE_TOOL_ID) ?? tools[0])?.id ?? DEFAULT_SINGLE_TOOL_ID
}
