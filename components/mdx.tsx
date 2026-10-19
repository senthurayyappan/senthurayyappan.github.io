import Link from 'next/link'
import Image, { type ImageProps } from 'next/image'
import { MDXRemote } from 'next-mdx-remote/rsc'
import React from 'react'
import { mdxOptions, type PostFormat } from '@/app/blog/markdown'

function CustomLink(props) {
  const href = props.href || ''

  // Footnote markers and their back-links are tiny; the hover sketch would swamp them.
  if ('data-footnote-ref' in props || 'data-footnote-backref' in props) {
    return <a {...props} />
  }

  if (href.startsWith('/')) {
    return <Link href={href} className="sa-link sa-mark" data-sa-mark="underline" data-sa-trigger="interaction" {...props}>{props.children}</Link>
  }

  if (href.startsWith('#')) {
    return <a className="sa-link sa-mark" data-sa-mark="underline" data-sa-trigger="interaction" {...props} />
  }

  return <a target="_blank" rel="noopener noreferrer" className="sa-link sa-mark" data-sa-mark="underline" data-sa-trigger="interaction" {...props} />
}

type ArticleImageProps = Omit<ImageProps, 'width' | 'height'> & {
  width?: number
  height?: number
  caption?: string
}

function ArticleImage({ caption, alt, width = 1200, height = 760, ...props }: ArticleImageProps) {
  return (
    <figure className="article-figure">
      <span className="article-figure__frame">
        <Image alt={alt} width={width} height={height} sizes="(max-width: 767px) 92vw, 760px" {...props} />
      </span>
      {(caption || alt) && <figcaption>{caption || alt}</figcaption>}
    </figure>
  )
}

type FloatImageProps = ArticleImageProps & {
  side?: 'left' | 'right'
  shape?: 'box' | 'circle' | 'soft'
}

// Markdown `![alt](src "caption")`. An image alone on its line becomes a figure (see
// remarkStandaloneImages); one inside a sentence stays inline. Markdown carries no
// intrinsic size, so this is a plain <img> rather than next/image.
function MarkdownImage({ 'data-figure': figure, title, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { 'data-figure'?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  const image = <img alt={alt ?? ''} loading="lazy" decoding="async" {...props} />
  if (!figure) return image
  return (
    <figure className="article-figure">
      <span className="article-figure__frame">{image}</span>
      {(title || alt) && <figcaption>{title || alt}</figcaption>}
    </figure>
  )
}

function FloatImage({
  side = 'right',
  shape = 'soft',
  caption,
  alt,
  width = 480,
  height = 480,
  ...props
}: FloatImageProps) {
  return (
    <figure className={`article-float article-float--${side} article-float--${shape}`}>
      <span className="article-figure__frame">
        <Image alt={alt} width={width} height={height} sizes="(max-width: 767px) 92vw, 360px" {...props} />
      </span>
      {(caption || alt) && <figcaption>{caption || alt}</figcaption>}
    </figure>
  )
}

function Callout({ title = 'Field note', tone = 'yellow', children }) {
  return (
    <aside className="sa-callout article-callout" data-sa-tone={tone}>
      <span className="article-callout__label">{title}</span>
      <div>{children}</div>
    </aside>
  )
}

function Pre({ children, 'data-language': language, ...props }) {
  const label = language && language !== 'text' ? language : 'code'
  return (
    <div className="article-code-wrap">
      <div className="article-code-label" aria-hidden="true">{label}</div>
      <pre data-language={language} {...props}>{children}</pre>
    </div>
  )
}

function Blockquote({ children, ...props }) {
  return <blockquote className="sketch-rule-left" {...props}>{children}</blockquote>
}

// Ids come from rehype-slug, which reads the heading's text content. Deriving them
// here from `children` turned any heading with code or emphasis into
// "[object Object]" and broke its table-of-contents link.
function createHeading(level) {
  const Heading = ({ id, className, children, ...props }) => {
    // The GFM footnote section brings its own visually hidden heading; leave it alone.
    if (!id || className) return React.createElement(`h${level}`, { id, className, ...props }, children)
    return React.createElement(
      `h${level}`,
      { id, className: `article-heading article-heading--${level}`, ...props },
      React.createElement('a', { href: `#${id}`, className: 'article-heading-link', 'aria-label': 'Link to this section' }, '#'),
      children,
    )
  }

  Heading.displayName = `Heading${level}`
  return Heading
}

const components = {
  h1: createHeading(1),
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
  h5: createHeading(5),
  h6: createHeading(6),
  img: MarkdownImage,
  Image: ArticleImage,
  Figure: ArticleImage,
  FloatImage,
  Callout,
  a: CustomLink,
  pre: Pre,
  blockquote: Blockquote,
  ul: (props) => <ul {...props} />,
  ol: (props) => <ol {...props} />,
  li: (props) => <li {...props} />,
  p: (props) => <p {...props} />,
  table: (props) => <div className="article-table-wrap"><table {...props} /></div>,
  hr: () => <hr className="sa-rule" data-sa-axis="horizontal" />,
}

export function CustomMDX({ source, format }: { source: string; format: PostFormat }) {
  return (
    <MDXRemote
      source={source}
      components={components}
      // blockJS would strip attribute expressions such as width={1200}. Posts are
      // first-party; next-mdx-remote still removes dangerous calls (eval, require, ...).
      options={{ blockJS: false, mdxOptions: mdxOptions(format) }}
    />
  )
}
