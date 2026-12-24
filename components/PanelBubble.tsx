'use client'

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { placeBubble, subjectInPanel, type Placement } from './bubblePlacement'

/** Long enough that sweeping the pointer across a grid does not flash every bubble. */
const OPEN_DELAY_MS = 90

/** Open state for a panel's bubble, with the ref and handlers that go on the whole panel. */
export function usePanelBubble(enabled: boolean) {
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const timer = useRef<number>()

  const cancel = useCallback(() => window.clearTimeout(timer.current), [])
  useEffect(() => cancel, [cancel])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    // Touch has no pointerleave to close it, so a tap elsewhere does.
    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const handlers: React.HTMLAttributes<HTMLDivElement> = enabled
    ? {
        onPointerEnter(event) {
          // A tap also fires pointerenter. Touch uses the button in the title.
          if (event.pointerType === 'touch') return
          cancel()
          timer.current = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS)
        },
        onPointerLeave(event) {
          if (event.pointerType === 'touch') return
          cancel()
          setOpen(false)
        },
        onFocus(event) {
          const target = event.target as HTMLElement
          if (target.matches('.panel-hit-area:focus-visible')) setOpen(true)
        },
        onBlur() {
          cancel()
          setOpen(false)
        },
      }
    : {}

  return { panelRef, open, setOpen, handlers }
}

/** `object-position` as fractions. Browsers compute its keywords to percentages. */
function objectPosition(element: Element): [number, number] {
  const [x = 50, y = 50] = getComputedStyle(element).objectPosition.split(' ').map(parseFloat)
  return [x / 100, y / 100]
}

interface PanelBubbleProps {
  id: string
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  titlePosition: string
  /** The point in the picture that speaks, as fractions of its width and height. */
  subject: readonly [number, number]
  children: React.ReactNode
}

/**
 * A panel's title, with its description in a speech bubble that points at the subject of
 * the picture. The bubble stays inside the panel and clear of the title. It is always in
 * the page, faded out while closed, so screen readers can reach it.
 */
export function PanelBubble({ id, open, onOpenChange, title, titlePosition, subject, children }: PanelBubbleProps) {
  const noteRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLParagraphElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState<Placement>()
  const [subjectX, subjectY] = subject

  // Measured on opening, before the browser paints. Kept while closing.
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const note = noteRef.current
      const bubble = bubbleRef.current
      if (!note || !bubble) return
      const panel = { width: note.offsetWidth, height: note.offsetHeight }
      const art = note.parentElement?.querySelector<HTMLImageElement>('.panel-art')
      const picture = art?.naturalWidth ? { width: art.naturalWidth, height: art.naturalHeight } : panel
      const titleHeight = titleRef.current?.offsetHeight ?? 0
      const atTop = titlePosition.startsWith('top')
      setPlacement(placeBubble({
        panel,
        bubble: { width: bubble.offsetWidth, height: bubble.offsetHeight },
        titleTop: atTop ? titleHeight : 0,
        titleBottom: atTop ? 0 : titleHeight,
        subject: subjectInPanel([subjectX, subjectY], picture, panel, art ? objectPosition(art) : [0.5, 0.5]),
      }))
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open, titlePosition, subjectX, subjectY])

  return (
    <div ref={noteRef} className="panel-note">
      <p ref={titleRef} className={`text ${titlePosition}`}>
        {title}
        <button
          type="button"
          className="panel-info"
          aria-label={`About ${title}`}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => onOpenChange(!open)}
        >
          <span aria-hidden="true">i</span>
        </button>
      </p>
      <div
        ref={bubbleRef}
        className="speech"
        data-open={open}
        style={placement && {
          left: placement.x,
          top: placement.y,
          transformOrigin: `${placement.tip.x}px ${placement.tip.y}px`,
        }}
      >
        <svg className="speech-shape" aria-hidden="true">
          <path d={placement?.path} />
        </svg>
        <span id={id}>{children}</span>
      </div>
    </div>
  )
}
