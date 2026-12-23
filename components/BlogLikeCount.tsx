'use client'

import { useEffect, useState } from 'react'
import { EyeIcon } from './EyeIcon'
import { engagementApiUrl, getLocalLiked, getVisitorId, postEngagementUrl } from './likeStorage'

type LikeResponse = {
  likes: number
  views?: number
}

const countsCache = new Map<string, LikeResponse>()

/** Fetches a post's counts and remembers them for the next time they are shown. */
export async function loadCounts(slug: string): Promise<LikeResponse | undefined> {
  const apiUrl = engagementApiUrl()
  if (!apiUrl) return undefined
  try {
    const visitor = getVisitorId()
    const response = await fetch(`${postEngagementUrl(apiUrl, slug, 'likes')}?viewer=${encodeURIComponent(visitor)}`)
    if (!response.ok) return undefined
    const data: LikeResponse = await response.json()
    countsCache.set(slug, data)
    return data
  } catch {
    return undefined
  }
}

export function BlogLikeCount({ slug }: { slug: string }) {
  const [likes, setLikes] = useState(() => countsCache.get(slug)?.likes ?? 0)
  const [views, setViews] = useState(() => countsCache.get(slug)?.views ?? 0)

  useEffect(() => {
    let current = true
    if (!countsCache.has(slug)) setLikes(getLocalLiked(slug) ? 1 : 0)

    function handleLocalLikeChange(event: Event) {
      const detail = (event as CustomEvent<{ slug: string; liked: boolean }>).detail
      if (detail?.slug === slug) setLikes(detail.liked ? 1 : 0)
    }

    window.addEventListener('senthur-blog-like-change', handleLocalLikeChange)

    void loadCounts(slug).then((data) => {
      if (!current || !data) return
      setLikes(data.likes)
      setViews(data.views ?? 0)
    })

    return () => {
      current = false
      window.removeEventListener('senthur-blog-like-change', handleLocalLikeChange)
    }
  }, [slug])

  return (
    <span className="blog-engagement-counts">
      <span className="blog-view-count" aria-label={`${views} views`}>
        <EyeIcon className="engagement-eye-icon" />
        <strong>{views}</strong>
      </span>
      <span className="blog-like-count" aria-label={`${likes} likes`}>
        <span aria-hidden="true">{'\u2665'}</span>
        <strong>{likes}</strong>
      </span>
    </span>
  )
}
