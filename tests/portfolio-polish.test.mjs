import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import test from 'node:test'
import { build } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const require = createRequire(import.meta.url)

const nextStubs = {
  'next/link': `import React from 'react'; export default function Link({ children, legacyBehavior, ...props }) { return <a {...props}>{children}</a> }`,
  'next/image': `import React from 'react'; export default function Image({ fill, priority, unoptimized, ...props }) { return <img {...props} /> }`,
  'next/navigation': `export function usePathname() { return '/' }`,
  'next-themes': `export function useTheme() { return { theme: 'light', resolvedTheme: 'light', setTheme() {} } }`,
}

async function renderComponent(entryPoint, exportName = 'default', props = {}) {
  const result = await build({
    entryPoints: [new URL(entryPoint, import.meta.url).pathname],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    write: false,
    external: ['react', 'react/jsx-runtime'],
    plugins: [{
      name: 'next-stubs',
      setup(plugin) {
        plugin.onResolve({ filter: /^next\/(link|image|navigation)$/ }, (args) => ({ path: args.path, namespace: 'next-stub' }))
        plugin.onResolve({ filter: /^next-themes$/ }, (args) => ({ path: args.path, namespace: 'next-stub' }))
        plugin.onLoad({ filter: /.*/, namespace: 'next-stub' }, (args) => ({ contents: nextStubs[args.path], loader: 'tsx' }))
      },
    }],
  })
  const componentModule = { exports: {} }
  new Function('require', 'module', 'exports', 'React', result.outputFiles[0].text)(require, componentModule, componentModule.exports, React)
  return renderToStaticMarkup(React.createElement(componentModule.exports[exportName], props))
}

test('compiled about page groups the experience panels in the requested order', async () => {
  const markup = await renderComponent('../app/about/page.tsx')

  assert.match(
    markup,
    /about-experience[^>]*>.*Research Intern @ DRDO \| DEBEL.*Research Intern @ IIT Madras.*Consultant @ Robotics and AI Institute.*Team Lead @ Spider Tronix, NITT/s,
  )
  assert.match(markup, /about-experience[^\"]*gap-4[^\"]*md:gap-\[22px\]/)
  assert.match(markup, /md:col-span-2 md:row-span-2[^>]*>.*Consultant @ Robotics and AI Institute/s)
  assert.match(markup, /md:col-span-3[^>]*>.*Team Lead @ Spider Tronix, NITT/s)
})

test('compiled navigation uses the shared SAButton control for both drawer actions', async () => {
  const markup = await renderComponent('../components/nav.tsx', 'Navbar')

  assert.match(markup, /sa-control[^>]*>.*aria-label="Open navigation"/s)
  assert.match(markup, /sa-control[^>]*>.*aria-label="Close navigation"/s)
})

test('portfolio polish CSS keeps the required visual contracts', async () => {
  const globals = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8')

  assert.match(globals, /\.panel \.text\s*\{[^}]*background-color:\s*var\(--sa-white\)[^}]*color:\s*var\(--sa-black\)/s)
  assert.match(globals, /\.panel \.text::after\s*\{\s*color:\s*var\(--sa-black\)/)
  assert.doesNotMatch(globals, /\.dark \.panel \.text\s*\{/)
  assert.match(globals, /\.sidenav::after\s*\{[^}]*bottom:\s*-56px/s)
  assert.doesNotMatch(globals, /\.comic-menu-button\s*\{[^}]*box-shadow/s)
  assert.match(globals, /\.article-engagement\s*\{[^}]*width:\s*100%/s)
  assert.match(globals, /\.blog-panel-details\s*\{[^}]*justify-content:\s*space-between/s)
  assert.match(globals, /\.blog-panel-image-tags\s*\{[^}]*position:\s*absolute[^}]*bottom:\s*calc\(100% \+ 6px\)/s)
  assert.match(globals, /@media \(max-width: 767px\)[\s\S]*?\.blog-panel-dateline\s*\{\s*white-space:\s*normal/)
  assert.match(
    globals,
    /\.footer-note,\s*\.site-footer \.sa-link\s*\{[^}]*font-family:\s*var\(--font-reading\)[^}]*font-synthesis:\s*none[^}]*font-variant-ligatures:\s*common-ligatures contextual[^}]*letter-spacing:\s*normal/s,
  )
})

test('blog cards always show their tags, summary and details, without a bubble', async () => {
  const markup = await renderComponent('../components/BlogExplorer.tsx', 'BlogExplorer', {
    posts: [{
      slug: 'ballbot-always-wins',
      formattedDate: 'April 26, 2025',
      metadata: {
        title: 'The Ballbot Always Wins',
        publishedAt: '2025-04-26',
        summary: 'Origin story',
        image: '/projects/ballbot.jpg',
        readingTime: 1,
        tags: ['robotics', 'build log'],
      },
    }],
  })

  assert.match(markup, /The Ballbot Always Wins.*blog-panel-image-tags/s)
  assert.match(markup, /<div id="([^"]+)" class="panel-caption">.*Origin story.*blog-panel-details.*aria-describedby="\1"/s)
  assert.doesNotMatch(markup, /panel-info|sr-only">Origin/)
})

test('publications list every paper with its authors in view', async () => {
  const markup = await renderComponent('../app/publications/page.tsx', 'default', {})

  assert.equal(markup.match(/class="panel-caption"/g).length, 5)
  assert.match(markup, /publication-title">Ibex: A reconfigurable.*capability<\/p><p class="publication-authors">Senthur Raj, Manu/s)
  assert.doesNotMatch(markup, /panel-info/)
})

test('panel descriptions stay in the page for screen readers and open in an unclipped bubble', async () => {
  const markup = await renderComponent('../components/ComicPanel.tsx', 'default', {
    title: 'Project', description: 'What it does', href: '/project',
  })
  const bubble = await readFile(new URL('../components/PanelBubble.tsx', import.meta.url), 'utf8')
  const globals = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8')

  assert.match(markup, /class="sr-only">What it does</)
  assert.match(markup, /aria-label="About Project" aria-expanded="false"/)
  assert.match(bubble, /<Popover\.Portal>/)
  assert.match(globals, /:has\(> \.panel-bubble\)\s*\{\s*pointer-events:\s*none/)
})

test('speech bubble shows its red and blue sides below and to the right, tail included', async () => {
  const result = await build({
    entryPoints: [new URL('../components/bubbleShape.ts', import.meta.url).pathname],
    bundle: true, format: 'esm', write: false,
  })
  const { bubbleShape, TAIL_HEIGHT } = await import(`data:text/javascript,${encodeURIComponent(result.outputFiles[0].text)}`)
  const ys = (path) => [...path.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map((match) => Number(match[1]))

  const xs = (path) => [...path.matchAll(/(-?[\d.]+) -?[\d.]+/g)].map((match) => Number(match[1]))

  for (const side of ['top', 'bottom']) {
    for (const corner of ['left', 'right']) {
      const { face, sides } = bubbleShape(240, 80, side, corner, 8)
      assert.doesNotMatch(face, /NaN/)
      assert.deepEqual(new Set(sides.map(({ tone }) => tone)), new Set(['side', 'bottom']))
      // The tail points at the panel: up when the bubble is below it, down when above.
      const heights = ys(face)
      const tip = side === 'bottom' ? Math.min(...heights) : Math.max(...heights)
      assert.ok(side === 'bottom' ? tip < 3 - TAIL_HEIGHT : tip > 77 + TAIL_HEIGHT)
      const tipX = xs(face)[heights.indexOf(tip)]
      assert.ok(corner === 'left' ? tipX < 25 : tipX > 215)
    }
  }
})

test('article engagement follows the prose and table-of-contents layout', async () => {
  const article = await readFile(new URL('../app/blog/[slug]/page.tsx', import.meta.url), 'utf8')

  assert.match(
    article,
    /<div className="article-layout">[\s\S]*?<ArticleToc [^>]*\/>[\s\S]*?<\/div>\s*<div className="article-engagement">/,
  )
})

test('the article engagement control includes its post view count', async () => {
  const priorApiUrl = process.env.NEXT_PUBLIC_LIKES_API_URL
  process.env.NEXT_PUBLIC_LIKES_API_URL = 'https://api.example.com'
  const markup = await renderComponent(
    '../components/ArticleLikeButton.tsx',
    'ArticleLikeButton',
    { slug: 'ballbot-always-wins' },
  )
  if (priorApiUrl === undefined) delete process.env.NEXT_PUBLIC_LIKES_API_URL
  else process.env.NEXT_PUBLIC_LIKES_API_URL = priorApiUrl

  assert.match(markup, /aria-label="0 views"/)
  assert.match(markup, /aria-label="Like this post"/)
})

test('the view icon matches the heart size and has a filled pupil', async () => {
  const globals = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8')
  const markup = await renderComponent('../components/EyeIcon.tsx', 'EyeIcon', {
    className: 'engagement-eye-icon',
  })

  assert.match(globals, /\.engagement-eye-icon\s*\{[^}]*width:\s*1\.35rem[^}]*height:\s*1\.35rem/s)
  assert.match(markup, /<circle[^>]*fill="currentColor"/)
})
