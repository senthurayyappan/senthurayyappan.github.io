'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Popover } from 'radix-ui'
import { bubbleShape, TAIL_HEIGHT, type Corner, type Side } from './bubbleShape'

/** Long enough that sweeping the pointer across a grid does not flash every bubble. */
const OPEN_DELAY_MS = 120

/** Open state for a panel's bubble, with the handlers that go on the whole panel. */
export function usePanelBubble(enabled: boolean) {
  const [open, setOpen] = useState(false)
  const timer = useRef<number>()

  const cancel = useCallback(() => window.clearTimeout(timer.current), [])
  useEffect(() => cancel, [cancel])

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

  return { open, setOpen, handlers }
}

/** How far the tail reaches over the panel. The rest of it bridges the gap between them. */
const TAIL_OVERLAP = 26
/** From the panel's corner to the bubble's. The right side also clears the red edge. */
const INSET = { left: 16, right: 22 }
const VIEWPORT_MARGIN = 12
const MAX_WIDTH = 336
/** Keeps a full-width panel on a phone, with equal room both ways, on the left. */
const LEFT_BIAS = 40
/** Matches the resting depth of the panels. */
const DEPTH = 8
/** With less of the panel than this on screen, the bubble sits above it instead. */
const MIN_VISIBLE_PANEL = 170

interface Placement {
  side: Side
  corner: Corner
  maxWidth: number
}

/** Picks the panel's lower left corner, or the lower right when that has no room. */
function placeBubble(panel: DOMRect): Placement {
  const roomFromLeft = window.innerWidth - VIEWPORT_MARGIN - (panel.left + INSET.left) - DEPTH
  const roomFromRight = panel.right - INSET.right - VIEWPORT_MARGIN - DEPTH
  const corner = roomFromLeft >= MAX_WIDTH || roomFromLeft + LEFT_BIAS >= roomFromRight ? 'left' : 'right'
  return {
    side: window.innerHeight - panel.top < MIN_VISIBLE_PANEL ? 'top' : 'bottom',
    corner,
    maxWidth: Math.min(MAX_WIDTH, corner === 'left' ? roomFromLeft : roomFromRight),
  }
}

/** The balloon, drawn to fit its text. Only ever rendered in the browser. */
function Balloon({ side, corner, maxWidth, children }: Placement & { children: React.ReactNode }) {
  const textRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const element = textRef.current
    if (!element) return
    // CSS keeps the full width once text has wrapped, so shrink to the longest line.
    // Radix holds the opening animation until it has placed the bubble, so nothing is
    // scaled yet.
    const text = document.createRange()
    text.selectNodeContents(element)
    const style = getComputedStyle(element)
    const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
    element.style.width = `${Math.ceil(text.getBoundingClientRect().width + padding) + 1}px`
    setBox({ width: element.offsetWidth, height: element.offsetHeight })
  }, [])

  const { width, height } = box
  const shape = useMemo(
    () => (width ? bubbleShape(width, height, side, corner, DEPTH) : null),
    [width, height, side, corner],
  )

  return (
    <div className="panel-bubble__balloon">
      {shape && (
        <svg className="panel-bubble__shape" width={width} height={height} aria-hidden="true">
          {shape.sides.map(({ tone, path }) => <path key={path} className={`panel-bubble__${tone}`} d={path} />)}
        </svg>
      )}
      <div className="panel-bubble__front">
        {shape && (
          <svg className="panel-bubble__shape" width={width} height={height} aria-hidden="true">
            <path className="panel-bubble__face" d={shape.face} />
            <path className="panel-bubble__sketch" d={shape.sketch} />
          </svg>
        )}
        <div ref={textRef} className="panel-bubble__text" style={{ maxWidth }}>{children}</div>
      </div>
    </div>
  )
}

interface PanelBubbleProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  panelRef: React.RefObject<HTMLElement>
  title: string
  titlePosition: string
  children: React.ReactNode
}

/**
 * A panel's title with its description in a speech bubble. The bubble is portalled to
 * <body>, so the panel cannot clip it. It hangs from one of the panel's lower corners,
 * clear of the artwork, and slides up when that corner is off screen. A panel
 * that is only just scrolled into view gets its bubble on top instead.
 */
export function PanelBubble({ open, onOpenChange, panelRef, title, titlePosition, children }: PanelBubbleProps) {
  const titleRef = useRef<HTMLParagraphElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  // Decided once per opening, so scrolling under the pointer cannot make the bubble jump,
  // and kept while it closes.
  const placementRef = useRef<Placement>({ side: 'bottom', corner: 'left', maxWidth: MAX_WIDTH })
  const wasOpen = useRef(false)
  if (open && !wasOpen.current && panelRef.current) {
    placementRef.current = placeBubble(panelRef.current.getBoundingClientRect())
  }
  wasOpen.current = open
  const { side, corner, maxWidth } = placementRef.current

  const anchorRef = useRef({
    getBoundingClientRect() {
      const panel = panelRef.current?.getBoundingClientRect() ?? new DOMRect()
      const placement = placementRef.current
      const x = placement.corner === 'left' ? panel.left + INSET.left : panel.right - INSET.right
      if (placement.side === 'top') return new DOMRect(x, panel.top, 0, 0)
      const bubbleHeight = bubbleRef.current?.offsetHeight ?? 0
      const lowest = window.innerHeight - bubbleHeight - (TAIL_HEIGHT - TAIL_OVERLAP) - VIEWPORT_MARGIN - 1
      return new DOMRect(x, Math.min(panel.bottom, lowest), 0, 0)
    },
  })

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Anchor virtualRef={anchorRef} />
      <p ref={titleRef} className={`text ${titlePosition}`}>
        {title}
        <button
          type="button"
          className="panel-info"
          aria-label={`About ${title}`}
          aria-expanded={open}
          onClick={() => onOpenChange(!open)}
        >
          <span aria-hidden="true">i</span>
        </button>
      </p>
      <Popover.Portal>
        <Popover.Content
          ref={bubbleRef}
          role="tooltip"
          className="panel-bubble"
          side={side}
          align={corner === 'left' ? 'start' : 'end'}
          data-corner={corner}
          sideOffset={TAIL_HEIGHT - TAIL_OVERLAP}
          collisionPadding={VIEWPORT_MARGIN}
          updatePositionStrategy="always"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            // The button toggles the bubble itself; closing here would reopen it.
            if (titleRef.current?.contains(event.target as Node)) event.preventDefault()
          }}
        >
          <Balloon side={side} corner={corner} maxWidth={maxWidth}>{children}</Balloon>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
