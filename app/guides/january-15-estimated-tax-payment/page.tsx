import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideShell } from '@/components/guides/guide-shell'
import { getGuide, guidePath } from '@/lib/guides/registry'
import { TAX_GUIDE_SLUG } from '@/lib/free-tools/seasonal'
import { pageMeta } from '@/lib/og/pages'
import { landingPath } from '@/lib/landing/registry'
import { isFeatureEnabled } from '@/lib/flags'
import { TRIAL_FLAG, TRIAL_NOTE } from '@/lib/trial/copy'

const g = getGuide(TAX_GUIDE_SLUG)!
export const metadata: Metadata = { ...pageMeta({ title: g.title, description: g.description, path: guidePath(g.slug), type: 'article', absoluteTitle: true }), alternates: { canonical: guidePath(g.slug) } }
export const revalidate = 60

const link = 'font-medium text-violet-300 underline decoration-violet-400/50 underline-offset-4 hover:text-white'

export default async function Page() {
  const trial = await isFeatureEnabled(TRIAL_FLAG).catch(() => false)
  return (
    <GuideShell g={g}>
      <p>For US individuals who use the calendar year, the fourth and final estimated tax payment for 2026 is due on <strong>Friday, January 15, 2027</strong>. This fourth payment period covers September 1 through December 31, 2026. To work out what to send, look at your whole year and subtract what you have already paid.</p>
      <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400">This guide is general information about US federal taxes, not tax advice. Check with the IRS or a qualified tax professional about your situation.</p>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-300/20 bg-amber-400/[0.07] p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">Due date</p>
          <p className="mt-1 text-xl font-bold text-white">Jan 15, 2027</p>
          <p className="mt-1 text-sm text-zinc-400">2026 fourth estimated payment</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-zinc-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">Starting point</p>
          <p className="mt-1 text-xl font-bold text-white">25–30%</p>
          <p className="mt-1 text-sm text-zinc-400">Common rule of thumb for profit</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-zinc-900 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Prior-year safe harbor</p>
          <p className="mt-1 text-xl font-bold text-white">100% or 110%</p>
          <p className="mt-1 text-sm text-zinc-400">Based on your 2025 federal tax</p>
        </div>
      </div>

      <h2>Start with your 2026 income and expenses</h2>
      <p>Add up the income you received during 2026 and subtract your deductible business expenses. If the year hasn’t ended, include a reasonable estimate for the remaining days. Include other income, such as wages, because it can change how much federal income tax you owe.</p>
      <p>Self-employed people generally need to plan for both federal income tax and self-employment tax. The <Link href="/free-tools/tax-set-aside-calculator" className={link}>free tax set-aside calculator</Link> gives a simplified 2026 estimate based on your revenue, expenses, filing status and state tax rate. It assumes self-employment income only and doesn’t include credits or every deduction.</p>

      <h2>Use 25–30% as a starting point</h2>
      <p>A common rule of thumb for freelancers is to set aside <strong>25–30% of net business profit</strong> (income minus business expenses) for taxes. For example, on $1,000 of net profit, that would be $250 to $300.</p>
      <p>This percentage is not an IRS rule. Your actual tax may be higher or lower depending on your income, filing status, deductions, credits and state taxes. The rule of thumb also tells you how much to save over time, not how much to send in January. For that, compare your estimate for the full year with the payments you have already made.</p>

      <h2>Check the IRS safe harbor rules</h2>
      <p>In general, if you expect to owe at least $1,000 after withholding and refundable credits, you can avoid a federal underpayment penalty by paying the <strong>smaller</strong> of the following on time:</p>
      <ul>
        <li><strong>90% of your total tax for 2026</strong>, or</li>
        <li><strong>100% of the total tax shown on your 2025 return</strong>. Your 2025 return must cover all 12 months.</li>
      </ul>
      <p>Use <strong>110%</strong> instead of 100% if your 2025 adjusted gross income (AGI) was more than $150,000, or more than $75,000 if you are married filing separately for 2026. Different rules apply to farmers, fishers and some other situations.</p>
      <p>Meeting a safe harbor helps you avoid an underpayment penalty. It doesn’t reduce your actual tax bill. If your 2026 tax is higher than the amount you paid, you still owe the difference when you file your return.</p>

      <h2>Work out the January payment</h2>
      <p>Under the regular installment method, estimated taxes are generally paid in four equal installments. By the January deadline, your payments and withholding for the year need to add up to your required annual amount:</p>
      <p className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-4 font-semibold text-white">Required annual amount − 2026 withholding − 2026 estimated payments already made − prior-year overpayment applied to 2026</p>
      <p>If the result is less than zero, treat it as zero for this payment.</p>
      <p><strong>Hypothetical example:</strong> Your total federal tax for 2025 was $8,000, and your 2025 AGI was under $150,000. You expect your 2026 federal tax to be $12,000. Ninety percent of $12,000 is $10,800, and 100% of $8,000 is $8,000, so your required annual amount is generally $8,000. If you have already made $6,000 in 2026 estimated payments and had no withholding or applied overpayment, sending $2,000 by January 15 would bring you to that minimum. You could still owe the remaining $4,000 of your estimated 2026 tax when you file, so you may want to save more than the minimum.</p>
      <p>The IRS figures underpayment penalties separately for each payment period. Catching up in January may not erase a penalty from an earlier period. If your income was uneven, the annualized income installment method may lower the amount required for some periods; see IRS Publication 505 and Form 2210.</p>

      <h2>Before you pay</h2>
      <ul>
        <li>Check your payment history in your IRS online account, and save the confirmation for any new payment.</li>
        <li>Make sure a payment sent in January 2027 is applied to <strong>tax year 2026</strong>. You can pay through the <a href="https://www.irs.gov/payments" className={link} target="_blank" rel="noopener noreferrer">IRS payments page</a>.</li>
        <li>Check your state separately. State estimated tax rules and due dates can differ from federal ones.</li>
        <li>If you file your 2026 Form 1040 or 1040-SR by January 31, 2027, and pay the rest of the tax you owe, you don’t need to make the January 15 payment. Any penalty for earlier underpayments can still apply.</li>
      </ul>

      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-amber-700/25 via-zinc-900 to-emerald-800/25 p-5 sm:p-6">
        <h2 className="!pt-0">Estimate your 2026 set-aside</h2>
        <p className="mt-2 text-sm">Enter your annual income and expenses to see a yearly estimate. The calculator divides that estimate by four; it doesn’t subtract payments you have already made.</p>
        <Link href="/free-tools/tax-set-aside-calculator" className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-white px-5 py-2 text-sm font-bold text-black hover:bg-zinc-200">Open the free tax calculator →</Link>
      </div>

      <h2>Keep your income and expenses together</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col rounded-2xl border border-white/10 bg-zinc-900 p-5">
          <h3 className="text-lg font-bold text-white">Expense tracker</h3>
          <p className="mt-2 flex-1 text-sm text-zinc-400">Log business expenses with receipts and see where your money goes.</p>
          <Link href={landingPath('expense-tracker')} className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-violet-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-violet-500">{trial ? 'Try Expense tracker free for 7 days' : 'See Expense tracker'} →</Link>
        </div>
        <div className="flex flex-col rounded-2xl border border-white/10 bg-zinc-900 p-5">
          <h3 className="text-lg font-bold text-white">Invoices</h3>
          <p className="mt-2 flex-1 text-sm text-zinc-400">Keep your clients and invoices in one place, and track which invoices are paid.</p>
          <Link href={landingPath('simple-invoice-tool-for-coaches')} className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-violet-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-violet-500">{trial ? 'Try Invoices free for 7 days' : 'See Invoices'} →</Link>
        </div>
      </div>
      {trial && <p className="text-sm text-zinc-400">{TRIAL_NOTE}</p>}

      <h2>Sources</h2>
      <ul className="text-sm">
        <li><a href="https://www.irs.gov/publications/p505" className={link} target="_blank" rel="noopener noreferrer">IRS Publication 505, Tax Withholding and Estimated Tax</a></li>
        <li><a href="https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes" className={link} target="_blank" rel="noopener noreferrer">IRS estimated taxes</a></li>
      </ul>
      <p className="border-t border-white/10 pt-5 text-sm text-zinc-400">This is not tax advice. The examples are illustrations, and your own tax obligations depend on your circumstances.</p>
    </GuideShell>
  )
}
