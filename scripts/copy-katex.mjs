// Copies KaTeX's stylesheet and fonts into public/katex so post pages that contain
// math can link them directly. Runs before `dev` and `build`; the output is ignored
// by git.
//
// KaTeX is resolved through rehype-katex, not the top level, because the stylesheet
// must come from the same KaTeX that renders the markup: class names change between
// minor versions (0.19 renamed .base to .katex-base), and a mismatch silently drops
// every subscript onto the baseline.
import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.resolve('rehype-katex'))
const katexDist = path.join(path.dirname(require.resolve('katex/package.json')), 'dist')
const target = path.join(process.cwd(), 'public', 'katex')

rmSync(target, { recursive: true, force: true })
mkdirSync(target, { recursive: true })
cpSync(path.join(katexDist, 'katex.min.css'), path.join(target, 'katex.min.css'))
cpSync(path.join(katexDist, 'fonts'), path.join(target, 'fonts'), {
  recursive: true,
  filter: (source) => !/\.(ttf|woff)$/.test(source),
})
