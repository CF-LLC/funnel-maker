const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const jiti = require('jiti')(__filename, { alias: { '@': root } })
const s = jiti('../lib/free-tools/seasonal.ts')
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

test('tax promo runs through January 15, 2027 Central Time and then expires', () => {
  assert.equal(s.isTaxPromoActive(Date.parse('2026-12-29T09:00:00-06:00')), true)
  assert.equal(s.isTaxPromoActive(Date.parse('2027-01-15T23:59:59.999-06:00')), true)
  assert.equal(s.isTaxPromoActive(Date.parse('2027-01-16T00:00:00-06:00')), false)
  assert.equal(s.isTaxPromoActive(Date.parse('2027-06-01T00:00:00Z')), false)
  assert.match(read('app/free-tools/page.tsx'), /dynamic = 'force-dynamic'/)
  assert.match(read('components/free-tools/free-tools-grid.tsx'), /: FREE_TOOLS/)
})

test('tax guide is registered, in sitemap, has a share card, and links to real tools', () => {
  const sitemap = jiti('../app/sitemap.ts').default
  const og = jiti('../lib/og/pages.ts')
  const { GUIDES } = jiti('../lib/guides/registry.ts')
  assert.ok(GUIDES.some((g) => g.slug === s.TAX_GUIDE_SLUG))
  const urls = sitemap().map((e) => new URL(e.url).pathname)
  assert.ok(urls.includes(s.TAX_GUIDE_PATH))
  assert.ok(og.ogCards().some((c) => c.path === s.TAX_GUIDE_PATH))
  const page = read('app/guides/' + s.TAX_GUIDE_SLUG + '/page.tsx')
  const { landingPath, getLanding } = jiti('../lib/landing/registry.ts')
  for (const slug of ['expense-tracker', 'simple-invoice-tool-for-coaches']) {
    assert.ok(getLanding(slug))
    assert.ok(urls.includes(landingPath(slug)))
    assert.ok(page.includes("landingPath('" + slug + "')"))
  }
  assert.match(page, /\/free-tools\/tax-set-aside-calculator/)
  assert.match(page, /not tax advice/i)
})
