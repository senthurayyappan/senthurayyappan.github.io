import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { evaluate } from '@mdx-js/mdx'
import { build } from 'esbuild'
import React from 'react'
import * as runtime from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'

// The plugins are ESM-only, so the TypeScript sources are bundled as ESM with their
// packages left external, written next to node_modules, and imported.
async function loadBlogModules() {
  const outdir = path.resolve('node_modules/.cache/blog-markdown-test')
  await mkdir(outdir, { recursive: true })
  await build({
    entryPoints: {
      utils: new URL('../app/blog/utils.ts', import.meta.url).pathname,
      markdown: new URL('../app/blog/markdown.ts', import.meta.url).pathname,
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    packages: 'external',
    outdir,
    outExtension: { '.js': '.mjs' },
    logLevel: 'error',
  })
  const utils = await import(pathToFileURL(path.join(outdir, 'utils.mjs')).href)
  const markdown = await import(pathToFileURL(path.join(outdir, 'markdown.mjs')).href)
  return { ...utils, ...markdown }
}

const modules = loadBlogModules()

async function render(source, format) {
  const { mdxOptions } = await modules
  const { default: Content } = await evaluate(source, { ...runtime, ...mdxOptions(format) })
  return renderToStaticMarkup(React.createElement(Content))
}

const headingSource = [
  '## Why `impedance` matters',
  '',
  'Text.',
  '',
  '## Why `impedance` matters',
  '',
  '### Torque is $\\tau = k\\theta$ & **bold**',
  '',
  '```markdown',
  '## Not a heading, it is inside a fence',
  '```',
].join('\n')

for (const format of ['md', 'mdx']) {
  test(`table-of-contents links resolve to rendered heading ids (${format})`, async () => {
    const { getPostOutline } = await modules
    const { tableOfContents } = getPostOutline(headingSource, format)
    const html = await render(headingSource, format)
    const ids = [...html.matchAll(/<h[23][^>]*\sid="([^"]+)"/g)].map((match) => match[1])

    assert.deepEqual(tableOfContents.map((item) => item.slug), ids)
    assert.equal(new Set(ids).size, ids.length, 'duplicate headings get distinct ids')
    assert.ok(!ids.some((id) => id.includes('object')), ids.join(', '))
    assert.equal(tableOfContents.length, 3, 'a ## line inside a code fence is not a heading')
  })
}

test('plain Markdown treats LaTeX braces and a bare < as text', async () => {
  const html = await render('Torque $\\dot{\\theta}_{0}$ and latency <1 ms when x < 5.', 'md')
  assert.match(html, /class="katex"/)
  assert.match(html, /latency &lt;1 ms when x &lt; 5/)
})

test('GFM tables, footnotes and task lists render as elements', async () => {
  const html = await render('| a | b |\n|---|--:|\n| 1 | 2 |\n\n- [x] done\n\nNote.[^1]\n\n[^1]: The note.', 'md')
  assert.match(html, /<table>/)
  assert.match(html, /text-align:right/)
  assert.match(html, /type="checkbox"/)
  assert.match(html, /data-footnotes/)
})

test('fenced code is highlighted at build time and labelled with its language', async () => {
  const html = await render('```python\nx = 1\n```', 'md')
  assert.match(html, /<pre[^>]*data-language="python"/)
  assert.match(html, /var\(--shiki-/)
})

test('an image alone on its line is lifted out of the paragraph', async () => {
  const html = await render('![Alt](/a.png "Caption")\n\nText with ![icon](/b.png) inline.', 'md')
  assert.match(html, /^<img[^>]*data-figure="true"/)
  assert.match(html, /<p>Text with <img(?![^>]*data-figure)[^>]*> inline\.<\/p>/)
})

test('the outline reports math and counts prose words only', async () => {
  const { getPostOutline } = await modules
  const withMath = getPostOutline('One two $x$ three\n\n```python\nignored words here\n```', 'md')
  assert.equal(withMath.hasMath, true)
  assert.equal(withMath.proseText.trim().split(/\s+/).length, 3)
  // Single-dollar inline math is on, so currency has to be escaped (see template.md).
  assert.equal(getPostOutline('Unescaped $5 and $6 is math.', 'md').hasMath, true)
  assert.equal(getPostOutline('Escaped \\$5 and \\$6 is not.', 'md').hasMath, false)
})
