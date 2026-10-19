import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeSlug from 'rehype-slug'
import rehypeKatex from 'rehype-katex'
import rehypeShiki from '@shikijs/rehype'
import { createCssVariablesTheme, type ShikiTransformer } from 'shiki'
import type { PluggableList } from 'unified'
import { visit } from 'unist-util-visit'

export type PostFormat = 'md' | 'mdx'

// A paragraph holding nothing but one image is a figure, not inline text. Lifting it
// out of the <p> lets the img component render a <figure> without nesting it inside
// a paragraph, which the HTML parser would otherwise split apart.
function remarkStandaloneImages() {
  return (tree) => {
    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || index === undefined) return
      const children = node.children.filter(
        (child) => !(child.type === 'text' && child.value.trim() === ''),
      )
      if (children.length !== 1 || children[0].type !== 'image') return
      const image = children[0]
      image.data = { ...image.data, hProperties: { ...image.data?.hProperties, dataFigure: 'true' } }
      parent.children[index] = image
    })
  }
}

// Shared by the renderer and the table-of-contents parser so both see the same tree
// (and therefore agree on heading text, which is what the slugs are derived from).
export const remarkPlugins: PluggableList = [remarkGfm, remarkMath, remarkStandaloneImages]

// Token colours resolve to --shiki-* custom properties, which globals.css maps onto
// the site's own code palette -- so highlighting follows the CSS, not a theme file.
const shikiTheme = createCssVariablesTheme({ name: 'sa-code', variablePrefix: '--shiki-' })

// Exposes the fence's language to the Pre component, which prints it as the label.
const languageLabel: ShikiTransformer = {
  pre(node) {
    node.properties['data-language'] = this.options.lang
  },
}

export const rehypePlugins: PluggableList = [
  // Slugs first: rehype-slug reads heading text, and later plugins rewrite math and
  // code into markup whose text no longer matches what the TOC parser sees.
  rehypeSlug,
  rehypeKatex,
  [
    rehypeShiki,
    {
      theme: shikiTheme,
      lazy: true,
      defaultLanguage: 'text',
      fallbackLanguage: 'text',
      transformers: [languageLabel],
    },
  ],
]

export function mdxOptions(format: PostFormat) {
  return {
    // Plain .md is compiled as CommonMark, so braces in LaTeX and a bare `<` are
    // ordinary text. Components such as <Figure> need .mdx.
    format,
    remarkPlugins,
    rehypePlugins,
  }
}
