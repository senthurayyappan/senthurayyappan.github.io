'use client'

import { useEffect, useState } from 'react'
import type { TableOfContentsItem } from '@/app/blog/utils'

// A heading counts as the current section once its top passes this line. It sits a
// little below .article-heading's scroll-margin-top, so following a TOC link lands
// on the section it names.
const ACTIVE_LINE_PX = 96

export function ArticleToc({ items }: { items: TableOfContentsItem[] }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null)

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.slug))
      .filter((heading): heading is HTMLElement => heading !== null)
    let frame = 0

    const update = () => {
      frame = 0
      let current: string | null = null
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > ACTIVE_LINE_PX) break
        current = heading.id
      }
      setActiveSlug(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [items])

  return (
    <aside className="article-toc" aria-label="Table of contents">
      <p>In this post</p>
      <ol>
        {items.map((item) => (
          <li key={item.slug} className={item.depth === 3 ? 'is-nested' : ''}>
            <a href={`#${item.slug}`} aria-current={item.slug === activeSlug ? 'location' : undefined}>
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </aside>
  )
}
