import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import test from 'node:test'

const packageRoot = new URL('../', import.meta.url)

test('package exposes the CSS entry points', async () => {
  const manifest = JSON.parse(await readFile(new URL('package.json', packageRoot), 'utf8'))
  assert.equal(manifest.name, '@senthur/sa-ui')
  assert.equal(manifest.version, '0.1.2')
  assert.equal(manifest.exports['./styles.css'], './dist/sa-ui.css')
  assert.equal(manifest.exports['./fonts.css'], './dist/sa-ui-fonts.css')
  assert.equal(manifest.exports['./tokens.css'], './src/tokens.css')
})

test('build emits core and optional font CSS', async () => {
  const core = await readFile(new URL('dist/sa-ui.css', packageRoot), 'utf8')
  const fonts = await readFile(new URL('dist/sa-ui-fonts.css', packageRoot), 'utf8')
  assert.match(core, /--sa-black:\s*#15130d/)
  assert.match(core, /@layer sa\.tokens/)
  assert.doesNotMatch(core, /@font-face/)
  const faces = [
    'overlock-latin-400-normal',
    'overlock-latin-400-italic',
    'overlock-latin-700-normal',
    'overlock-latin-700-italic',
    'chelsea-market-latin-400-normal',
  ]
  for (const face of faces) {
    const file = `fonts/${face}.woff2`
    assert.ok(fonts.includes(file), `${file} is not referenced`)
    await stat(new URL(`dist/${file}`, packageRoot))
  }
})

test('core CSS owns the readable system font stack', async () => {
  const core = await readFile(new URL('dist/sa-ui.css', packageRoot), 'utf8')
  const fonts = await readFile(new URL('dist/sa-ui-fonts.css', packageRoot), 'utf8')

  assert.match(core, /--sa-font-reading:\s*ui-sans-serif,\s*system-ui,\s*sans-serif/)
  assert.match(core, /--font-reading:\s*var\(--sa-font-reading\)/)
  assert.match(core, /--font-display:\s*var\(--sa-font-display\)/)
  assert.match(fonts, /--sa-font-reading:\s*['\"]?Overlock['\"]?,/)
  assert.match(fonts, /--sa-font-display:\s*['\"]?Chelsea Market['\"]?,/)
})

test('dark theme keeps the red sides and outlines blocks in a softened text colour', async () => {
  const core = await readFile(new URL('dist/sa-ui.css', packageRoot), 'utf8')
  const dark = core.match(/data-sa-theme=['"]?dark[^{]*\{([^}]*)\}/)[1]

  assert.match(dark, /--sa-surface:\s*var\(--sa-charcoal\)/)
  assert.match(dark, /--sa-frame-color:\s*color-mix\(in srgb,\s*var\(--sa-text\) 75%,\s*var\(--sa-surface\)\)/)
  assert.match(dark, /--sa-edge-color:\s*var\(--sa-frame-color\)/)
  assert.doesNotMatch(dark, /--sa-side:/)
})

test('temporary public compatibility font is absent', async () => {
  await assert.rejects(
    stat(new URL('../../public/fonts/senthur-handwriting.woff', packageRoot)),
    { code: 'ENOENT' },
  )
})
