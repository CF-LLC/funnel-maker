const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const jiti = require('jiti')(__filename, { alias: { '@': root } })
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

test('trial copy: monthly only, card up front, 7 days, refund from first charge', () => {
  const C = jiti('../lib/trial/copy.ts')
  assert.equal(C.TRIAL_FLAG, 'trial_public'); assert.equal(C.TRIAL_DAYS, 7)
  for (const s of [C.TRIAL_NOTE, C.TRIAL_FAQ[1]]) { assert.match(s, /[Mm]onthly/); assert.match(s, /7/); assert.match(s, /card/i); assert.match(s, /[Yy]early plans (have no trial|are billed right away)/) }
  assert.match(C.TRIAL_REFUND, /first charge/)
})

test('trial wording is gated behind the trial_public runtime flag (default off migration)', () => {
  const mig = read('supabase/migrations/20261101d_trial_flag.sql')
  assert.match(mig, /'trial_public', false/); assert.match(mig, /on conflict \(key\) do nothing/); assert.ok(!/drop|delete|update /i.test(mig))
  assert.match(read('app/pricing/page.tsx'), /isFeatureEnabled\(TRIAL_FLAG\)/)
  assert.match(read('components/pricing-plans.tsx'), /\{trial && <p data-trial-note/)
  for (const p of ['app/terms/page.tsx', 'app/refund/page.tsx']) { const s = read(p); assert.match(s, /isFeatureEnabled\(TRIAL_FLAG\)/); assert.match(s, /\{trial && /) }
  assert.match(read('components/free-tools/free-tool-extras.tsx'), /Start 7-day free trial/)
  assert.match(read('lib/free-tools/upgrade.ts'), /TRIAL_NOTE/)
  assert.ok(!/Create an account/.test(read('components/free-tools/free-tool-extras.tsx')))
  // Homepage price + sign-up page reuse the same TRIAL_NOTE, gated by trial_public.
  assert.match(read('app/page.tsx'), /isFeatureEnabled\(TRIAL_FLAG\)/)
  assert.match(read('app/page.tsx'), /\{trial && <p data-trial-note[\s\S]*TRIAL_NOTE/)
  assert.match(read('lib/home/v2.ts'), /TRIAL_NOTE/)
  assert.match(read('components/home/v2/home-v2.tsx'), /data-trial-note/)
  assert.match(read('app/tools/[slug]/page.tsx'), /isFeatureEnabled\(TRIAL_FLAG\)/)
  assert.match(read('app/tools/[slug]/page.tsx'), /trial \? 'Start 7-day free trial'/)
  assert.match(read('app/tools/[slug]/page.tsx'), /trial \? TRIAL_NOTE/)
  assert.match(read('app/auth/register/page.tsx'), /isFeatureEnabled\(TRIAL_FLAG\)/)
  assert.match(read('components/auth/register-form.tsx'), /\{trial && \(/)
  assert.match(read('components/auth/register-form.tsx'), /TRIAL_NOTE/)
  // No ungated trial claim anywhere in public pages
  for (const p of ['app/pricing/page.tsx', 'app/terms/page.tsx', 'app/refund/page.tsx', 'components/pricing-plans.tsx', 'lib/og/pages.ts', 'lib/landing/registry.ts', 'app/page.tsx', 'app/auth/register/page.tsx', 'components/auth/register-form.tsx', 'components/home/v2/home-v2.tsx']) {
    const s = read(p).replace(/\{trial && [^\n]*/g, '').replace(/trial \? '[^']*'/g, '')
    assert.ok(!/free trial/i.test(s), p)
  }
})
