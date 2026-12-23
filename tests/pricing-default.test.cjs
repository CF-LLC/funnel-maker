// Single Tool plan defaults to Invoices (client work), with Data Removal still selectable.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const jiti = require('jiti')(__filename, { alias: { '@': root } })
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const { singleTools, defaultSingleToolId, DEFAULT_SINGLE_TOOL_ID } = jiti('../lib/pricing-single.ts')
const { LAUNCH_FLAG_KEYS } = jiti('../tools/registry.ts')
const allOn = Object.fromEntries(LAUNCH_FLAG_KEYS.map((k) => [k, true]))
const allOff = Object.fromEntries(LAUNCH_FLAG_KEYS.map((k) => [k, false]))

test('Single Tool default is Invoices, a live ungated client-work tool', () => {
  assert.equal(DEFAULT_SINGLE_TOOL_ID, 'invoices')
  assert.equal(defaultSingleToolId(), 'invoices')
  assert.equal(defaultSingleToolId(allOff), 'invoices')
  assert.equal(defaultSingleToolId(allOn), 'invoices')
  for (const flags of [{}, allOff, allOn]) {
    const tools = singleTools(flags)
    assert.ok(tools.some((t) => t.id === 'invoices'), 'Invoices is on the Single Tool plan')
    assert.equal(tools.find((t) => t.id === defaultSingleToolId(flags)).name, 'Invoices')
  }
})

test('Data Removal stays selectable on the Single Tool plan', () => {
  for (const flags of [{}, allOff, allOn]) {
    const tools = singleTools(flags)
    assert.ok(tools.some((t) => t.id === 'dataremoval' && t.name === 'Data Removal'))
  }
})

test('pricing card uses the Invoices default for the dropdown and Get button', () => {
  const src = read('components/pricing-plans.tsx')
  assert.match(src, /useState<Exclude<SoldKey, 'all'>>\(defaultTool\)/)
  assert.match(src, /cta\(tool, `Get \$\{/)
  assert.doesNotMatch(src, /useState<Exclude<SoldKey, 'all'>>\(tools\[0\]/)
  assert.match(read('lib/pricing-single.ts'), /\{ id: 'dataremoval', name: 'Data Removal' \}/)
})
