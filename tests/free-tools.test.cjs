const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const jiti = require('jiti')(__filename, { alias: { '@': root } })
const { FREE_TOOLS, FREE_TOOLS_CTA, freeToolPath, getFreeTool, freeToolJsonLd } = jiti('../lib/free-tools/registry.ts')
const sitemap = jiti('../app/sitemap.ts').default
const robots = jiti('../app/robots.ts').default
const { isProtectedPath } = jiti('../tools/registry.ts')
const inv = jiti('../lib/free-tools/invoice.ts')

test('free tools registry: unique slugs, complete SEO fields, each has a page', () => {
  const slugs = FREE_TOOLS.map((t) => t.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  assert.ok(getFreeTool('invoice-generator'))
  for (const t of FREE_TOOLS) {
    assert.match(t.slug, /^[a-z0-9-]+$/)
    assert.ok(t.title && t.h1 && t.description && t.blurb && t.name, t.slug)
    assert.ok(t.description.length <= 170, `${t.slug} meta description too long`)
    assert.ok(t.title.toLowerCase().includes(t.h1.toLowerCase()), `${t.slug} title must contain the H1 keyword`)
    assert.ok(t.feeds.href.startsWith('/'), t.slug)
    assert.ok(fs.existsSync(path.join(root, 'app', 'free-tools', t.slug, 'page.tsx')), `${t.slug} page missing`)
    const ld = freeToolJsonLd(t, 'https://saasnation.site/')
    assert.equal(ld['@type'], 'WebApplication')
    assert.equal(ld.url, `https://saasnation.site${freeToolPath(t.slug)}`)
    assert.equal(ld.offers.price, '0')
  }
  assert.equal(FREE_TOOLS_CTA, 'Want this saved and automated? $12/mo or $99/yr')
})

test('sitemap lists /free-tools and every free tool; robots allows them and points to sitemap', () => {
  const urls = sitemap().map((e) => new URL(e.url).pathname)
  assert.ok(urls.includes('/free-tools'))
  for (const t of FREE_TOOLS) assert.ok(urls.includes(freeToolPath(t.slug)), t.slug)
  assert.equal(new Set(urls).size, urls.length)
  for (const u of urls) assert.equal(isProtectedPath(u), false, `${u} must be public`)
  const r = robots()
  const rules = [].concat(r.rules)
  assert.ok(rules.some((x) => x.userAgent === '*' && x.allow === '/'))
  assert.ok(!rules.some((x) => [].concat(x.disallow || []).some((d) => '/free-tools'.startsWith(d))))
  assert.match(r.sitemap, /\/sitemap\.xml$/)
})

test('middleware does not protect free tools for signed-out visitors', () => {
  assert.equal(isProtectedPath('/free-tools'), false)
  for (const t of FREE_TOOLS) assert.equal(isProtectedPath(freeToolPath(t.slug)), false)
})

test('free invoice maps to paid PDF shape and totals', () => {
  const f = inv.blankFreeInvoice('2026-10-28')
  assert.equal(f.dueDate, '2026-11-11')
  f.fromName = 'Acme'; f.toName = 'Client'; f.taxRate = '10'; f.currency = 'EUR'
  f.lines = [{ description: 'Design', quantity: '2', price: '150.50' }, { description: '', quantity: '1', price: '' }]
  const d = inv.toPreviewData(f)
  assert.equal(d.lines.length, 1)
  assert.equal(d.lines[0].unit_price_cents, 15050)
  assert.equal(d.tax_rate, 10)
  assert.equal(d.currency, 'EUR')
  assert.equal(inv.toPreviewData({ ...f, currency: 'XXX' }).currency, 'USD')
  assert.equal(inv.pdfFileName('INV/01 x'), 'invoice-INV_01_x.pdf')
})

test('free invoice generator never stores data', () => {
  const src = fs.readFileSync(path.join(root, 'components/free-tools/invoice-generator.tsx'), 'utf8') + fs.readFileSync(path.join(root, 'lib/free-tools/invoice.ts'), 'utf8')
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|fetch\(|supabase|document\.cookie/)
})

const hr = jiti('../lib/free-tools/hourly-rate.ts')
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`)

test('hourly rate: hand-checked example', () => {
  // 75k take-home, 25% tax => profit 100k, taxes 25k; expenses 500/mo = 6k; pre-buffer 106k; +10% = 116.6k
  // 52-6 = 46 weeks * 40h * 50% = 920 billable hours => 126.7391.../hr
  const r = hr.calcRate({ income: 75000, incomePeriod: 'year', expensesMonthly: 500, taxPct: 25, hoursPerWeek: 40, weeksOff: 6, bufferPct: 10, billablePct: 50, projectHours: 20 })
  close(r.taxes, 25000); close(r.expenses, 6000); close(r.preBuffer, 106000); close(r.buffer, 10600); close(r.gross, 116600)
  assert.equal(r.workingWeeks, 46); close(r.billableHours, 920)
  close(r.hourly, 116600 / 920); close(r.day, (116600 / 920) * 8); close(r.project, (116600 / 920) * 20)
  close(r.monthlyGross, 116600 / 12)
  assert.equal(hr.roundUp(r.hourly), 127)
})

test('hourly rate: monthly income, zero tax/buffer, 100% billable', () => {
  const r = hr.calcRate({ income: 5000, incomePeriod: 'month', expensesMonthly: 0, taxPct: 0, hoursPerWeek: 30, weeksOff: 2, bufferPct: 0, billablePct: 100 })
  close(r.gross, 60000); close(r.billableHours, 1500); close(r.hourly, 40); close(r.day, 320); close(r.project, 800)
})

test('hourly rate: billing less of your time raises the rate proportionally', () => {
  const base = { income: 60000, incomePeriod: 'year', expensesMonthly: 200, taxPct: 30, hoursPerWeek: 40, weeksOff: 4, bufferPct: 15 }
  const a = hr.calcRate({ ...base, billablePct: 100 }), b = hr.calcRate({ ...base, billablePct: 50 })
  close(b.hourly, a.hourly * 2); close(a.gross, b.gross)
})

test('hourly rate: guards against bad input', () => {
  const r = hr.calcRate({ income: NaN, incomePeriod: 'year', expensesMonthly: -5, taxPct: 150, hoursPerWeek: 0, weeksOff: 60, bufferPct: -1, billablePct: 50 })
  assert.equal(r.hourly, 0); assert.ok(Number.isFinite(r.gross)); assert.equal(r.workingWeeks, 1)
  const t = hr.calcRate({ income: 10000, incomePeriod: 'year', expensesMonthly: 0, taxPct: 100, hoursPerWeek: 10, weeksOff: 0, bufferPct: 0, billablePct: 100 })
  assert.ok(Number.isFinite(t.hourly)); close(t.taxes, 90000) // tax clamped to 90%
  assert.equal(hr.roundUp(40.01), 41); assert.equal(hr.roundUp(40), 40); assert.equal(hr.roundUp(40.004), 40)
})

test('hourly rate calculator never stores data', () => {
  const src = fs.readFileSync(path.join(root, 'components/free-tools/hourly-rate-calculator.tsx'), 'utf8') + fs.readFileSync(path.join(root, 'lib/free-tools/hourly-rate.ts'), 'utf8')
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|fetch\(|supabase|document\.cookie/)
})

test('canonical site URL is the apex, never the funnels. app host', () => {
  const { canonicalSiteUrl, SITE_URL } = jiti('../lib/free-tools/site-url.ts')
  assert.equal(canonicalSiteUrl(undefined), 'https://saasnation.site')
  assert.equal(canonicalSiteUrl(''), 'https://saasnation.site')
  assert.equal(canonicalSiteUrl('https://funnels.saasnation.site/'), 'https://saasnation.site')
  assert.equal(canonicalSiteUrl('http://www.saasnation.site'), 'https://saasnation.site')
  assert.equal(canonicalSiteUrl('not a url'), 'https://saasnation.site')
  const old = process.env.NEXT_PUBLIC_APP_URL
  process.env.NEXT_PUBLIC_APP_URL = 'https://funnels.saasnation.site'
  try { assert.equal(canonicalSiteUrl(), canonicalSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)) } finally { if (old === undefined) delete process.env.NEXT_PUBLIC_APP_URL; else process.env.NEXT_PUBLIC_APP_URL = old }
  if (!process.env.NEXT_PUBLIC_SITE_URL) {
    assert.equal(SITE_URL, 'https://saasnation.site')
    for (const e of sitemap()) assert.ok(e.url.startsWith('https://saasnation.site'), e.url)
    assert.equal(robots().sitemap, 'https://saasnation.site/sitemap.xml')
  }
  const layout = fs.readFileSync(path.join(root, 'app/layout.tsx'), 'utf8')
  assert.match(layout, /metadataBase: new URL\(SITE_URL\)/)
})

const utm = jiti('../lib/free-tools/utm.ts')
const P = { source: 'google', medium: 'cpc', campaign: 'spring_sale' }

test('utm: normalizes bare domains and builds params in order', () => {
  const r = utm.buildUtmUrl('example.com', P)
  assert.deepEqual(r, { ok: true, url: 'https://example.com/?utm_source=google&utm_medium=cpc&utm_campaign=spring_sale' })
  assert.equal(utm.buildUtmUrl('  http://Example.com/a  ', P).url, 'http://example.com/a?utm_source=google&utm_medium=cpc&utm_campaign=spring_sale')
  assert.equal(utm.buildUtmUrl('example.com:8080/x', P).url, 'https://example.com:8080/x?utm_source=google&utm_medium=cpc&utm_campaign=spring_sale')
})

test('utm: keeps existing query and hash, replaces existing utm_ keys', () => {
  const r = utm.buildUtmUrl('https://ex.com/p?ref=home&utm_source=old#signup', { ...P, content: 'hero' })
  assert.equal(r.url, 'https://ex.com/p?ref=home&utm_source=google&utm_medium=cpc&utm_campaign=spring_sale&utm_content=hero#signup')
  const u = new URL(r.url)
  assert.equal(u.hash, '#signup'); assert.equal(u.searchParams.get('ref'), 'home'); assert.equal(u.searchParams.getAll('utm_source').length, 1)
  assert.ok(!r.url.includes('utm_term'), 'empty optional params are omitted')
})

test('utm: encodes values safely; tidy option normalizes naming', () => {
  const raw = utm.buildUtmUrl('ex.com', { source: 'News Letter', medium: 'e&mail', campaign: 'Black Friday #1', term: 'a=b' })
  const u = new URL(raw.url)
  assert.equal(u.searchParams.get('utm_source'), 'News Letter'); assert.equal(u.searchParams.get('utm_medium'), 'e&mail')
  assert.equal(u.searchParams.get('utm_campaign'), 'Black Friday #1'); assert.equal(u.searchParams.get('utm_term'), 'a=b'); assert.equal(u.hash, '')
  assert.ok(!/[ #]/.test(raw.url.split('?')[1]))
  assert.equal(utm.tidy('  Black-Friday  Sale!! '), 'black_friday_sale')
  assert.equal(utm.buildUtmUrl('ex.com', { source: 'Face Book', medium: 'Paid Social', campaign: 'Q4 Launch' }, { tidy: true }).url, 'https://ex.com/?utm_source=face_book&utm_medium=paid_social&utm_campaign=q4_launch')
})

test('utm: rejects invalid URLs and missing required fields', () => {
  for (const bad of ['', '   ', 'not a url', 'javascript:alert(1)', 'mailto:a@b.com', 'ftp://ex.com', 'localhostish', 'http://', 'https://exa mple.com']) {
    assert.equal(utm.buildUtmUrl(bad, P).ok, false, bad)
  }
  assert.equal(utm.buildUtmUrl('ex.com', { ...P, source: '' }).ok, false)
  assert.equal(utm.buildUtmUrl('ex.com', { ...P, medium: ' ' }).ok, false)
  assert.equal(utm.buildUtmUrl('ex.com', { ...P, campaign: '' }).ok, false)
  assert.equal(utm.buildUtmUrl('ex.com', { ...P, source: '!!!' }, { tidy: true }).ok, false)
})

test('utm: build several uses one campaign and per-line source/medium', () => {
  const rows = utm.buildMany('ex.com/l', 'google/cpc\n\n Newsletter \nx/social', { source: '', medium: 'email', campaign: 'launch' }, { tidy: true })
  assert.equal(rows.length, 3)
  assert.deepEqual(rows.map((r) => r.result.url), [
    'https://ex.com/l?utm_source=google&utm_medium=cpc&utm_campaign=launch',
    'https://ex.com/l?utm_source=newsletter&utm_medium=email&utm_campaign=launch',
    'https://ex.com/l?utm_source=x&utm_medium=social&utm_campaign=launch',
  ])
  for (const pr of utm.UTM_PRESETS) assert.equal(pr.source + pr.medium, utm.tidy(pr.source) + utm.tidy(pr.medium))
})

test('utm builder never stores data', () => {
  const src = fs.readFileSync(path.join(root, 'components/free-tools/utm-builder.tsx'), 'utf8') + fs.readFileSync(path.join(root, 'lib/free-tools/utm.ts'), 'utf8')
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|fetch\(|supabase|document\.cookie/)
})

const qr = jiti('../lib/free-tools/qr.ts')
const jsQR = require('jsqr')
const decode = (data, ecl = 'M', o = { fg: '#111111', bg: '#ffffff', margin: 4, px: 300 }) => {
  const img = qr.matrixToRgba(qr.makeMatrix(data, ecl), o)
  const r = jsQR(img.data, img.width, img.height)
  return r && r.data
}

test('qr: payload formats for every content type', () => {
  assert.equal(qr.buildPayload('url', { url: 'example.com/menu?x=1#a' }).data, 'https://example.com/menu?x=1#a')
  assert.equal(qr.buildPayload('url', { url: 'javascript:alert(1)' }).ok, false)
  assert.equal(qr.buildPayload('text', { text: '' }).ok, false)
  assert.equal(qr.buildPayload('wifi', { ssid: 'My;Net', password: 'p:a,s"s\\', security: 'WPA' }).data, 'WIFI:T:WPA;S:My\\;Net;P:p\\:a\\,s\\"s\\\\;;')
  assert.equal(qr.buildPayload('wifi', { ssid: 'Cafe', security: 'nopass', hidden: true }).data, 'WIFI:T:nopass;S:Cafe;H:true;;')
  assert.equal(qr.buildPayload('wifi', { ssid: 'Cafe', security: 'WPA' }).ok, false)
  assert.equal(qr.buildPayload('email', { email: 'a@b.co', subject: 'Hi there', body: 'A&B' }).data, 'mailto:a@b.co?subject=Hi%20there&body=A%26B')
  assert.equal(qr.buildPayload('email', { email: 'nope' }).ok, false)
  assert.equal(qr.buildPayload('phone', { phone: '+1 (555) 123-4567' }).data, 'tel:+15551234567')
  const v = qr.buildPayload('vcard', { firstName: 'Ana', lastName: 'Ruiz, Jr', org: 'Acme; Co', vPhone: '+1 555 000', vEmail: 'ana@acme.co', website: 'acme.co' }).data
  assert.equal(v, ['BEGIN:VCARD', 'VERSION:3.0', 'N:Ruiz\\, Jr;Ana;;;', 'FN:Ana Ruiz\\, Jr', 'ORG:Acme\\; Co', 'TEL;TYPE=CELL:+1555000', 'EMAIL:ana@acme.co', 'URL:https://acme.co/', 'END:VCARD'].join('\r\n'))
  assert.equal(qr.buildPayload('vcard', {}).ok, false)
})

test('qr: generated codes decode back to the exact payload (jsQR), incl. UTF-8 and all ECC levels', () => {
  for (const ecl of ['L', 'M', 'Q', 'H']) assert.equal(decode('https://saasnation.site/free-tools', ecl), 'https://saasnation.site/free-tools')
  for (const s of ['WIFI:T:WPA;S:Cafe;P:secret;;', 'Café ☕ – naïve 日本', qr.buildPayload('vcard', { firstName: 'Ana', lastName: 'Ruiz' }).data, 'x'.repeat(800)]) assert.equal(decode(s), s)
  assert.equal(decode('colored', 'M', { fg: '#1e3a8a', bg: '#fef3c7', margin: 2, px: 256 }), 'colored')
})

test('qr: svg output and contrast warnings', () => {
  const m = qr.makeMatrix('hi', 'L')
  assert.equal(m.size, 21)
  const svg = qr.matrixToSvg(m, { fg: '#000000', bg: '#ffffff', margin: 4, px: 256 })
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="256" height="256" viewBox="0 0 29 29"/)
  assert.ok(qr.contrastRatio('#000000', '#ffffff') > 20)
  assert.equal(qr.contrastWarning('#111111', '#ffffff'), null)
  assert.match(qr.contrastWarning('#aaaaaa', '#bbbbbb'), /low/)
  assert.match(qr.contrastWarning('#ffffff', '#000000'), /Light code/)
  assert.match(qr.contrastWarning('zz', '#fff'), /hex/)
  assert.throws(() => qr.makeMatrix('x'.repeat(4000), 'H'))
})

test('qr generator never stores data or calls an API', () => {
  const src = fs.readFileSync(path.join(root, 'components/free-tools/qr-code-generator.tsx'), 'utf8') + fs.readFileSync(path.join(root, 'lib/free-tools/qr.ts'), 'utf8')
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|supabase|document\.cookie|api\.qrserver|chart\.googleapis/)
})

test('public marketing pages declare a canonical; signed-in pages untouched', () => {
  const pages = { 'app/page.tsx': '/', 'app/pricing/page.tsx': '/pricing', 'app/templates/page.tsx': '/templates', 'app/terms/page.tsx': '/terms', 'app/privacy/page.tsx': '/privacy', 'app/refund/page.tsx': '/refund', 'app/data-removal/page.tsx': '/data-removal' }
  for (const [f, c] of Object.entries(pages)) {
    const src = fs.readFileSync(path.join(root, f), 'utf8')
    assert.ok(src.includes(`alternates: { canonical: '${c}' }`) || new RegExp(`pageMeta\\(\\{[^)]*path: '${c.replace(/\//g, '\\/')}'`).test(src), f)
    assert.equal(isProtectedPath(c), false, c)
  }
  for (const f of ['app/dashboard/page.tsx']) if (fs.existsSync(path.join(root, f))) assert.ok(!fs.readFileSync(path.join(root, f), 'utf8').includes('canonical'), f)
})

const sig = jiti('../lib/free-tools/email-signature.ts')
test('email signature: safeUrl only allows http, https, mailto and tel', () => {
  assert.equal(sig.safeUrl('example.com'), 'https://example.com/')
  assert.equal(sig.safeUrl('http://a.co/x?y=1'), 'http://a.co/x?y=1')
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,hi', 'vbscript:x', 'file:///etc/passwd', 'ftp://a.co', 'blob:https://a.co/1', 'https://a.co/"onmouseover=x', 'https://user:pw@a.co', 'not a url', '', 'localhost'])
    assert.equal(sig.safeUrl(bad), null, bad)
  assert.equal(sig.safeUrl('a@b.co', 'email'), 'mailto:a@b.co')
  assert.equal(sig.safeUrl('a@b.co?bcc=x@y.z', 'email'), null)
  assert.equal(sig.safeUrl('javascript:a@b.co', 'email'), null)
  assert.equal(sig.safeUrl('+1 (555) 010-2030', 'tel'), 'tel:+15550102030')
  assert.equal(sig.safeUrl('call me', 'tel'), null)
})
test('email signature: escapes user input and never emits scripts or unsafe links', () => {
  const evil = '<script>alert(1)</script>"\'&'
  const d = { name: evil, title: evil, company: evil, address: evil, phone: '555 0100', email: 'a@b.co', website: 'javascript:alert(1)', linkedin: 'data:text/html,x', x: 'x.com/me', customLabel: '<b>hi</b>', customUrl: 'https://cal.com/me', imageUrl: 'javascript:alert(1)' }
  for (const [t] of sig.SIG_TEMPLATES) {
    const h = sig.buildSignature(d, { template: t, color: '#123456' })
    assert.doesNotMatch(h, /<script|javascript:|data:|on\w+=|<b>hi/i, t)
    assert.match(h, /&lt;script&gt;alert\(1\)&lt;\/script&gt;&quot;&#39;&amp;/)
    const hrefs = [...h.matchAll(/href="([^"]*)"/g)].map((m) => m[1])
    assert.ok(hrefs.length >= 4 && hrefs.every((u) => /^(https?:\/\/|mailto:|tel:)/.test(u)), hrefs.join())
    assert.match(h, /^<table[^>]*cellpadding="0"/)
    assert.doesNotMatch(h, /<style|class=|<div/)
    assert.doesNotMatch(h, /<img/)
    assert.match(h, /#123456/)
  }
})
test('email signature: color, images and local preview handling', () => {
  const d = { name: 'Ana', imageUrl: 'https://cdn.example.com/logo.png' }
  assert.match(sig.buildSignature(d, { template: 'classic', color: 'red;background:url(x)' }), /#4f46e5/)
  assert.doesNotMatch(sig.buildSignature(d, { template: 'classic', color: 'red;background:url(x)' }), /url\(x\)/)
  assert.match(sig.buildSignature(d, { template: 'sidebar', color: '#000000' }), /<img src="https:\/\/cdn\.example\.com\/logo\.png"/)
  const loc = sig.buildSignature({ name: 'Ana' }, { template: 'banner', color: '#000000', previewImageSrc: 'blob:http://localhost/abc' })
  assert.match(loc, /<img src="blob:/)
  assert.doesNotMatch(sig.buildSignature({ name: 'Ana' }, { template: 'banner', color: '#000000', previewImageSrc: 'javascript:x' }), /<img/)
  assert.doesNotMatch(sig.buildSignature({ name: 'Ana' }, { template: 'banner', color: '#000000' }), /<img/)
})
test('email signature: no storage, network or upload in the tool', () => {
  const src = ['components/free-tools/email-signature-generator.tsx', 'lib/free-tools/email-signature.ts', 'app/free-tools/email-signature-generator/page.tsx'].map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n')
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|FormData|supabase|document\.cookie|window\.open/)
  assert.match(src, /ClipboardItem/)
  assert.match(src, /'text\/html'/)
  assert.match(src, /alternates: \{ canonical: freeToolPath|pageMeta\(\{[^)]*path: freeToolPath/)
  assert.ok(sitemap().some((e) => e.url.endsWith('/free-tools/email-signature-generator')))
})

test('late invoice kit: days late, fee math, reminders (no send), guide + sitemap', () => {
  const li = jiti('../lib/free-tools/late-invoice.ts')
  assert.equal(li.daysLateFrom('2026-10-01', new Date(2026, 9, 22)), 21)
  assert.equal(li.daysLateFrom('2026-11-01', new Date(2026, 9, 22)), 0)
  assert.equal(li.daysLateFrom('nope'), 0)
  assert.deepEqual(li.lateFee(1200, 'monthly', 1.5, 21), { fee: 12.6, total: 1212.6 })
  assert.deepEqual(li.lateFee(1200, 'flat', 5, 3), { fee: 60, total: 1260 })
  assert.deepEqual(li.lateFee(1200, 'flat', 5, 0), { fee: 0, total: 1200 })
  assert.deepEqual(li.lateFee(-5, 'monthly', 999, 10), { fee: 0, total: 0 })
  const inp = { number: 'INV-7', amount: 1200, dueDate: '2026-10-01', daysLate: 21, client: 'Acme', you: 'Sam', mode: 'monthly', ratePct: 1.5 }
  for (const tone of ['warm', 'neutral', 'direct']) {
    const r = li.reminders(inp, tone)
    assert.equal(r.length, 3)
    assert.deepEqual(r.map((m) => m.step), [1, 2, 3])
    for (const m of r) { assert.match(m.body, /INV-7/); assert.match(m.body, /Acme/); assert.match(m.body, /Sam/); assert.doesNotMatch(m.body + m.subject, /mailto:|undefined|NaN/) }
    assert.doesNotMatch(r[0].body, /late fee/)
    assert.match(r[2].body, /\$12\.60/)
  }
  const blank = li.reminders({ ...inp, number: '', client: '', you: '' }, 'neutral')
  assert.match(blank[0].body, /\[client name\]/)
  const src = fs.readFileSync(path.join(root, 'components/free-tools/late-invoice-kit.tsx'), 'utf8')
  assert.doesNotMatch(src, /mailto:|fetch\(|localStorage|sessionStorage/)
  assert.match(src, /not legal advice/)
  assert.match(src, /@media print/)
  const urls = sitemap().map((e) => new URL(e.url).pathname)
  assert.ok(urls.includes('/free-tools/late-invoice-kit') && urls.includes('/guides/overdue-invoice-email-templates'))
  assert.ok(fs.existsSync(path.join(root, 'app/guides/overdue-invoice-email-templates/page.tsx')))
  assert.equal(jiti('../lib/acquisition/core.ts').cleanRef('latekit'), 'latekit')
})

const tax = jiti('../lib/free-tools/tax-set-aside.ts')
test('tax set-aside: 2026 single filer hand-checked example', () => {
  const r = tax.calcTaxSetAside({ revenue: 80000, expenses: 12000, filingStatus: 'single', stateRatePct: 5 })
  close(r.netProfit, 68000)
  const seBase = 68000 * 0.9235
  close(r.seTax, seBase * 0.153)
  close(r.halfSeDeduction, r.seTax / 2)
  close(r.agi, 68000 - r.seTax / 2)
  assert.equal(r.standardDeduction, 16100)
  close(r.taxableIncome, r.agi - 16100)
  close(r.federalIncomeTax, tax.federalIncomeTax(r.taxableIncome, 'single'))
  close(r.stateIncomeTax, r.agi * 0.05)
  close(r.totalTax, r.seTax + r.federalIncomeTax + r.stateIncomeTax)
  close(r.quarterlyPayment, r.totalTax / 4)
  close(r.setAsidePct, (r.totalTax / 80000) * 100)
  assert.ok(r.totalTax > 10000 && r.totalTax < 25000)
})

test('tax set-aside: MFJ pays less federal income tax than single on the same profit', () => {
  const base = { revenue: 90000, expenses: 10000, stateRatePct: 0 }
  const single = tax.calcTaxSetAside({ ...base, filingStatus: 'single' })
  const mfj = tax.calcTaxSetAside({ ...base, filingStatus: 'mfj' })
  assert.ok(mfj.federalIncomeTax < single.federalIncomeTax)
  assert.equal(mfj.standardDeduction, 32200)
})

test('tax set-aside: no SE tax under $400 profit; expenses above revenue clamp to zero', () => {
  const low = tax.calcTaxSetAside({ revenue: 300, expenses: 0, filingStatus: 'single', stateRatePct: 5 })
  assert.equal(low.seTax, 0)
  const z = tax.calcTaxSetAside({ revenue: 1000, expenses: 5000, filingStatus: 'hoh', stateRatePct: 5 })
  assert.equal(z.netProfit, 0); assert.equal(z.totalTax, 0); assert.equal(z.setAsidePct, 0)
})

test('tax set-aside calculator never stores data and stays an estimate', () => {
  const src = ['components/free-tools/tax-set-aside-calculator.tsx', 'lib/free-tools/tax-set-aside.ts', 'app/free-tools/tax-set-aside-calculator/page.tsx'].map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n')
  assert.doesNotMatch(src, /localStorage|sessionStorage|indexedDB|fetch\(|supabase|document\.cookie/)
  assert.match(src, /not tax advice/)
  assert.match(src, /expense-tracker/)
  assert.match(src, /simple-invoice-tool-for-coaches/)
  assert.ok(sitemap().some((e) => e.url.endsWith('/free-tools/tax-set-aside-calculator')))
  assert.ok(fs.existsSync(path.join(root, 'app/free-tools/tax-set-aside-calculator/page.tsx')))
})
