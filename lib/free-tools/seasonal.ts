// The featured tax calculator stays through the end of January 15, 2027, Central Time.
// Midnight starting January 16, 2027 in America/Chicago (CST, UTC-6).
export const TAX_PROMO_ENDS_AT = Date.parse('2027-01-16T00:00:00-06:00')
export const TAX_TOOL_SLUG = 'tax-set-aside-calculator'
export const TAX_GUIDE_SLUG = 'january-15-estimated-tax-payment'
export const TAX_GUIDE_PATH = `/guides/${TAX_GUIDE_SLUG}`

export function isTaxPromoActive(now: number = Date.now()): boolean {
  return now < TAX_PROMO_ENDS_AT
}
