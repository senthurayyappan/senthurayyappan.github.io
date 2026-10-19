import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import GithubSlugger from 'github-slugger'
import { toString } from 'mdast-util-to-string'
import remarkMdx from 'remark-mdx'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { remarkPlugins, type PostFormat } from './markdown'

export type Metadata = {
  title: string
  publishedAt: string
  updatedAt?: string
  summary: string
  draft?: boolean
  className?: string
  image?: string
  imagePosition?: string
  readingTime?: number
  tags?: string[]
}

export type BlogPost = {
  metadata: Metadata
  slug: string
  content: string
  format: PostFormat
  tableOfContents: TableOfContentsItem[]
  hasMath: boolean
}

export type TableOfContentsItem = {
  depth: 2 | 3
  title: string
  slug: string
}

function asString(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  return undefined
}

function asTags(value: unknown): string[] | undefined {
  const raw = Array.isArray(value)
    ? value.map(String)
    : typeof value === 'string'
      ? value.split(',')
      : []
  const tags = raw.map((tag) => tag.trim()).filter(Boolean)
  return tags.length > 0 ? tags : undefined
}

function parseFrontmatter(fileContent: string) {
  const { data, content } = matter(fileContent)
  const body = content.trim()

  return {
    metadata: {
      title: asString(data.title) ?? '',
      publishedAt: asString(data.publishedAt) ?? '',
      updatedAt: asString(data.updatedAt),
      summary: asString(data.summary) ?? '',
      draft: data.draft === true,
      className: asString(data.className),
      image: asString(data.image),
      imagePosition: asString(data.imagePosition),
      tags: asTags(data.tags),
    } as Metadata,
    content: body,
  }
}

const POST_EXTENSIONS = new Set(['.md', '.mdx'])

function getPostFiles(dir: string) {
  return fs
    .readdirSync(dir)
    .filter((file) => POST_EXTENSIONS.has(path.extname(file)) && !file.startsWith('template.'))
}

function getPostData(dir: string): BlogPost[] {
  const posts = getPostFiles(dir).map((file) => {
    const { metadata, content } = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf-8'))
    const format: PostFormat = path.extname(file) === '.md' ? 'md' : 'mdx'
    const { tableOfContents, hasMath, proseText } = getPostOutline(content, format)
    metadata.readingTime = calculateReadingTime(proseText)
    return {
      metadata,
      slug: path.basename(file, path.extname(file)),
      content,
      format,
      tableOfContents,
      hasMath,
    }
  })

  const slugs = new Set<string>()
  for (const post of posts) {
    if (slugs.has(post.slug)) {
      throw new Error(`Two blog posts share the slug "${post.slug}" (.md and .mdx). Rename one.`)
    }
    slugs.add(post.slug)
  }
  return posts
}

// Drafts render under `next dev` so they can be previewed, and are left out of the
// static export -- and therefore out of the index, RSS feed and sitemap.
export function getBlogPosts() {
  const posts = getPostData(path.join(process.cwd(), 'app', 'blog', 'posts'))
  return process.env.NODE_ENV === 'production' ? posts.filter((post) => !post.metadata.draft) : posts
}

export type PostOutline = {
  tableOfContents: TableOfContentsItem[]
  hasMath: boolean
  proseText: string
}

// Parses the post with the same remark plugins the renderer uses. Heading slugs are
// produced the way rehype-slug produces them -- one github-slugger per document,
// walking every heading in order -- so TOC links match the rendered ids, including
// duplicate headings and headings that contain code, emphasis or links.
export function getPostOutline(content: string, format: PostFormat): PostOutline {
  const processor = unified().use(remarkParse)
  if (format === 'mdx') processor.use(remarkMdx)
  processor.use(remarkPlugins)
  const tree = processor.runSync(processor.parse(content))

  const slugger = new GithubSlugger()
  const tableOfContents: TableOfContentsItem[] = []
  let hasMath = false
  const prose: string[] = []

  visit(tree, (node: any) => {
    if (node.type === 'heading') {
      const title = toString(node, { includeImageAlt: false, includeHtml: false }).trim()
      const slug = slugger.slug(title)
      if (node.depth === 2 || node.depth === 3) tableOfContents.push({ depth: node.depth, title, slug })
    }
    if (node.type === 'math' || node.type === 'inlineMath') hasMath = true
    if (node.type === 'text') prose.push(node.value)
  })

  return { tableOfContents, hasMath, proseText: prose.join(' ') }
}

export function formatDate(date: string, includeRelative = false) {
  let currentDate = new Date()
  if (!date.includes('T')) {
    date = `${date}T00:00:00`
  }
  let targetDate = new Date(date)

  let yearsAgo = currentDate.getFullYear() - targetDate.getFullYear()
  let monthsAgo = currentDate.getMonth() - targetDate.getMonth()
  let daysAgo = currentDate.getDate() - targetDate.getDate()

  let formattedDate = ''

  if (yearsAgo > 0) {
    formattedDate = `${yearsAgo}y ago`
  } else if (monthsAgo > 0) {
    formattedDate = `${monthsAgo}mo ago`
  } else if (daysAgo > 0) {
    formattedDate = `${daysAgo}d ago`
  } else {
    formattedDate = 'Today'
  }

  let fullDate = targetDate.toLocaleString('en-us', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  if (!includeRelative) {
    return fullDate
  }

  return `${fullDate} (${formattedDate})`
}

export function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200
  const words = content.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / wordsPerMinute))
}
