'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { calcTaxSetAside, FILING_STATUSES, TAX_YEAR, type FilingStatus, type TaxSetAsideInput } from '@/lib/free-tools/tax-set-aside'
import { landingPath } from '@/lib/landing/registry'

// Browser-only: state lives in React memory only. No browser storage, no network calls.
const inp = 'w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none'
const lbl = 'mb-1 block text-xs font-medium text-zinc-400'
const money = (x: number, d = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: d, minimumFractionDigits: d }).format(Number.isFinite(x) ? x : 0)
const pct = (x: number) => `${(Number.isFinite(x) ? x : 0).toFixed(1)}%`

export function TaxSetAsideCalculator() {
  const [revenue, setRevenue] = useState('80000')
  const [expenses, setExpenses] = useState('12000')
  const [status, setStatus] = useState<FilingStatus>('single')
  const [stateRate, setStateRate] = useState('5')
  const num = (s: string) => Number(String(s).replace(/[, $%]/g, '')) || 0
  const input: TaxSetAsideInput = useMemo(() => ({
    revenue: num(revenue), expenses: num(expenses), filingStatus: status, stateRatePct: num(stateRate),
  }), [revenue, expenses, status, stateRate])
  const r = useMemo(() => calcTaxSetAside(input), [input])

  return (
    <div className="space-y-8">
      <p className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
        Q4 estimated taxes for {TAX_YEAR} are due January 15. Use this to see a yearly set-aside, then divide by four for a quarterly amount.
      </p>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <form className="min-w-0 space-y-5" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className={lbl} htmlFor="revenue">Revenue / income this year</label>
            <div className="relative"><span className="pointer-events-none absolute left-3 top-2 text-sm text-zinc-500">$</span><input id="revenue" inputMode="decimal" className={`${inp} pl-7`} value={revenue} onChange={(e) => setRevenue(e.target.value)} /></div>
          </div>
          <div>
            <label className={lbl} htmlFor="expenses">Deductible business expenses</label>
            <div className="relative"><span className="pointer-events-none absolute left-3 top-2 text-sm text-zinc-500">$</span><input id="expenses" inputMode="decimal" className={`${inp} pl-7`} value={expenses} onChange={(e) => setExpenses(e.target.value)} /></div>
          </div>
          <div>
            <label className={lbl} htmlFor="status">Filing status</label>
            <select id="status" className={inp} value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)}>
              {FILING_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className={lbl} htmlFor="state">Estimated state tax rate</label>
            <div className="relative">
              <input id="state" inputMode="decimal" className={`${inp} pr-10`} value={stateRate} onChange={(e) => setStateRate(e.target.value)} />
              <span className="pointer-events-none absolute right-3 top-2 text-xs leading-5 text-zinc-500">%</span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">Default 5%. Use 0 if your state has no income tax. This is a flat-rate estimate, not your state’s full brackets.</p>
          </div>
        </form>

        <section aria-live="polite" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-amber-600/30 via-zinc-900 to-emerald-700/30 p-6 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">Total tax to set aside</p>
            <p className="mt-1 text-5xl font-extrabold tracking-tight sm:text-6xl" data-testid="total-tax">{money(r.totalTax)}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-black/30 p-3"><p className="text-xs text-zinc-400">Per invoice</p><p className="text-xl font-bold">{pct(r.setAsidePct)}</p></div>
              <div className="rounded-xl bg-black/30 p-3"><p className="text-xs text-zinc-400">Each quarter</p><p className="text-xl font-bold">{money(r.quarterlyPayment)}</p></div>
            </div>
          </div>
          <dl className="mt-4 divide-y divide-white/5 rounded-2xl border border-white/10 bg-zinc-900/60 text-sm">
            {[
              ['Estimated net profit', money(r.netProfit)],
              ['Self-employment tax', money(r.seTax)],
              ['Federal income tax', money(r.federalIncomeTax)],
              ['State income tax', money(r.stateIncomeTax)],
              ['Total tax to set aside', money(r.totalTax)],
              ['Recommended % per invoice', pct(r.setAsidePct)],
              ['Quarterly estimated payment', money(r.quarterlyPayment)],
            ].map(([k, v], i) => (
              <div key={k} className={`flex justify-between gap-4 px-4 py-2 ${i === 4 ? 'font-bold text-white' : 'text-zinc-300'}`}><dt>{k}</dt><dd className="font-mono">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300">
            On <b>{money(input.revenue)}</b> of revenue and <b>{money(input.expenses)}</b> of expenses, estimated net profit is <b>{money(r.netProfit)}</b>. Setting aside about <b>{pct(r.setAsidePct)}</b> of each invoice covers roughly <b>{money(r.totalTax)}</b> for the year, or <b>{money(r.quarterlyPayment)}</b> each quarter.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Estimate only, not tax advice. Uses {TAX_YEAR} federal standard deduction and brackets, self-employment tax on 92.35% of net profit, and a flat state rate on profit after half of SE tax. Assumes self-employment income only. Does not include QBI, credits, other income, itemized deductions, or W-2 wages. Talk to a tax professional before you pay estimated taxes.
          </p>
        </section>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-lg font-bold text-white">Track the expenses behind this estimate</h2>
          <p className="mt-2 text-sm text-zinc-300">Expense tracker logs business costs with receipts, so the deductible total you type here is easier to stand behind at tax time.</p>
          <Link href={landingPath('expense-tracker')} className="mt-4 inline-flex min-h-[44px] items-center font-semibold text-amber-300 hover:text-white">See Expense tracker →</Link>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-lg font-bold text-white">Bill the work that created this income</h2>
          <p className="mt-2 text-sm text-zinc-300">Invoices keeps clients and invoices in one place, with a PDF and a pay link through your own Stripe, so revenue is easier to total.</p>
          <Link href={landingPath('simple-invoice-tool-for-coaches')} className="mt-4 inline-flex min-h-[44px] items-center font-semibold text-amber-300 hover:text-white">See Invoices →</Link>
        </div>
      </section>
    </div>
  )
}
