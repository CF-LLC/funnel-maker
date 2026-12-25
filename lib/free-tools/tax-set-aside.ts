// US freelancer tax set-aside estimate for tax year 2026. Pure functions; unit-tested.
// Figures: IRS IR-2025-103 / Rev. Proc. 2025-32 (standard deduction, brackets) and the 2026 Social Security wage base.
// This is a planning estimate, not tax advice. No QBI, credits, other income, or itemizing.

export type FilingStatus = 'single' | 'mfj' | 'mfs' | 'hoh'

export type TaxSetAsideInput = {
  revenue: number
  expenses: number
  filingStatus: FilingStatus
  stateRatePct: number
}

export type TaxSetAsideResult = {
  netProfit: number
  seTax: number
  seSocialSecurity: number
  seMedicare: number
  seAdditionalMedicare: number
  halfSeDeduction: number
  agi: number
  standardDeduction: number
  taxableIncome: number
  federalIncomeTax: number
  stateIncomeTax: number
  totalTax: number
  setAsidePct: number
  quarterlyPayment: number
}

export const TAX_YEAR = 2026
export const SE_FACTOR = 0.9235
export const SS_WAGE_BASE_2026 = 184_500
export const SS_RATE = 0.124
export const MEDICARE_RATE = 0.029
export const ADDL_MEDICARE_RATE = 0.009
export const SE_TAX_FLOOR = 400

export const STANDARD_DEDUCTION_2026: Record<FilingStatus, number> = {
  single: 16_100,
  mfj: 32_200,
  mfs: 16_100,
  hoh: 24_150,
}

export const ADDL_MEDICARE_THRESHOLD: Record<FilingStatus, number> = {
  single: 200_000,
  mfj: 250_000,
  mfs: 125_000,
  hoh: 200_000,
}

/** Inclusive top of each bracket except the last (37%). Amounts are taxable income. */
export const BRACKETS_2026: Record<FilingStatus, { upTo: number; rate: number }[]> = {
  single: [
    { upTo: 12_400, rate: 0.10 },
    { upTo: 50_400, rate: 0.12 },
    { upTo: 105_700, rate: 0.22 },
    { upTo: 201_775, rate: 0.24 },
    { upTo: 256_225, rate: 0.32 },
    { upTo: 640_600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  mfj: [
    { upTo: 24_800, rate: 0.10 },
    { upTo: 100_800, rate: 0.12 },
    { upTo: 211_400, rate: 0.22 },
    { upTo: 403_550, rate: 0.24 },
    { upTo: 512_450, rate: 0.32 },
    { upTo: 768_700, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  mfs: [
    { upTo: 12_400, rate: 0.10 },
    { upTo: 50_400, rate: 0.12 },
    { upTo: 105_700, rate: 0.22 },
    { upTo: 201_775, rate: 0.24 },
    { upTo: 256_225, rate: 0.32 },
    { upTo: 384_350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  hoh: [
    { upTo: 17_700, rate: 0.10 },
    { upTo: 67_450, rate: 0.12 },
    { upTo: 105_700, rate: 0.22 },
    { upTo: 201_775, rate: 0.24 },
    { upTo: 256_200, rate: 0.32 },
    { upTo: 640_600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
}

export const FILING_STATUSES: { id: FilingStatus; label: string }[] = [
  { id: 'single', label: 'Single' },
  { id: 'mfj', label: 'Married filing jointly' },
  { id: 'mfs', label: 'Married filing separately' },
  { id: 'hoh', label: 'Head of household' },
]

const n = (v: number, min = 0, max = Number.MAX_SAFE_INTEGER) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min)

export function federalIncomeTax(taxableIncome: number, status: FilingStatus): number {
  let left = n(taxableIncome)
  let tax = 0
  let prev = 0
  for (const b of BRACKETS_2026[status] ?? BRACKETS_2026.single) {
    const slice = Math.min(left, b.upTo - prev)
    if (slice <= 0) break
    tax += slice * b.rate
    left -= slice
    prev = b.upTo
  }
  return tax
}

export function calcTaxSetAside(i: TaxSetAsideInput): TaxSetAsideResult {
  const revenue = n(i.revenue)
  const expenses = n(i.expenses)
  const status: FilingStatus = FILING_STATUSES.some((s) => s.id === i.filingStatus) ? i.filingStatus : 'single'
  const stateRate = n(i.stateRatePct, 0, 20) / 100
  const netProfit = Math.max(0, revenue - expenses)
  const seBase = netProfit >= SE_TAX_FLOOR ? netProfit * SE_FACTOR : 0
  const seSocialSecurity = Math.min(seBase, SS_WAGE_BASE_2026) * SS_RATE
  const seMedicare = seBase * MEDICARE_RATE
  const seAdditionalMedicare = Math.max(0, seBase - ADDL_MEDICARE_THRESHOLD[status]) * ADDL_MEDICARE_RATE
  const seTax = seSocialSecurity + seMedicare + seAdditionalMedicare
  const halfSeDeduction = seTax / 2
  const agi = Math.max(0, netProfit - halfSeDeduction)
  const standardDeduction = STANDARD_DEDUCTION_2026[status]
  const taxableIncome = Math.max(0, agi - standardDeduction)
  const federal = federalIncomeTax(taxableIncome, status)
  const stateIncomeTax = agi * stateRate
  const totalTax = seTax + federal + stateIncomeTax
  return {
    netProfit, seTax, seSocialSecurity, seMedicare, seAdditionalMedicare, halfSeDeduction, agi, standardDeduction, taxableIncome,
    federalIncomeTax: federal, stateIncomeTax, totalTax,
    setAsidePct: revenue > 0 ? (totalTax / revenue) * 100 : 0,
    quarterlyPayment: totalTax / 4,
  }
}
