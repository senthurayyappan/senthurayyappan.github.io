/** Where a panel's speech bubble goes, and the shape it takes there. All in pixels. */

export interface Point { x: number; y: number }
export interface Size { width: number; height: number }

interface PlacementInput {
  panel: Size
  bubble: Size
  /** The strips at the top and bottom of the panel that its title takes. */
  titleTop: number
  titleBottom: number
  /** What the bubble speaks for, in panel coordinates. */
  subject: Point
}

export interface Placement {
  /** The bubble's top left corner in the panel. */
  x: number
  y: number
  /** The tip of the tail, from the bubble's top left corner. */
  tip: Point
  path: string
}

const GAP = 28
const TAIL_MIN = 14
const TAIL_MAX = 34
/** How much of the bubble's edge the tail takes, measured from its corner. */
const TAIL_BASE = 17
const TAIL_LEAN_OUT = 14
const RADIUS = 5
const NARROW_PANEL = 220

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, Math.max(min, max)))

/** Maps a point in the picture to the panel, following `object-fit: cover`. */
export function subjectInPanel(subject: readonly [number, number], picture: Size, panel: Size, position: readonly [number, number]): Point {
  const scale = Math.max(panel.width / picture.width, panel.height / picture.height)
  const along = (at: number, size: number, room: number, align: number) =>
    clamp(at * size * scale + (room - size * scale) * align, 0, room)
  return {
    x: along(subject[0], picture.width, panel.width, position[0]),
    y: along(subject[1], picture.height, panel.height, position[1]),
  }
}

/** The balloon's outline. The tail continues one corner; the other three are rounded. */
function outline({ width, height }: Size, tip: Point, left: boolean, above: boolean) {
  // Worked out for a tail at the lower left, then mirrored.
  const at = (x: number, y: number) => `${(left ? x : width - x).toFixed(1)} ${(above ? y : height - y).toFixed(1)}`
  const right = width - 1
  const bottom = height - 1
  const r = RADIUS
  return [
    `M${at(1, 1 + r)}`,
    `Q${at(1, 1)} ${at(1 + r, 1)}`,
    `L${at(right - r, 1)}`,
    `Q${at(right, 1)} ${at(right, 1 + r)}`,
    `L${at(right, bottom - r)}`,
    `Q${at(right, bottom)} ${at(right - r, bottom)}`,
    `L${at(1 + TAIL_BASE, bottom)}`,
    `L${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`,
    `L${at(1, bottom)}Z`,
  ].join('')
}

/** Tries the bubble on each side of the subject and keeps the one whose tail gets closest. */
export function placeBubble({ panel, bubble, titleTop, titleBottom, subject: exact }: PlacementInput): Placement {
  const margin = panel.width <= NARROW_PANEL ? 6 : 12
  const top = titleTop ? titleTop + 6 : margin
  const bottom = panel.height - (titleBottom ? titleBottom + 6 : margin)
  // The tail cannot follow a subject under the title or off the edge.
  const subject = { x: clamp(exact.x, margin, panel.width - margin), y: clamp(exact.y, top, bottom) }
  let best: (Placement & { cost: number }) | undefined

  for (const above of [true, false]) {
    for (const left of [true, false]) {
      const x = clamp(left ? subject.x + 6 : subject.x - 6 - bubble.width, margin, panel.width - margin - bubble.width)
      const y = above
        ? clamp(subject.y - GAP - bubble.height, top, bottom - TAIL_MIN - bubble.height)
        : clamp(subject.y + GAP, top + TAIL_MIN, bottom - bubble.height)

      // From the tail's corner to the subject: down the tail, and inward along the edge.
      const reach = above ? subject.y - (y + bubble.height) : y - subject.y
      const inward = left ? subject.x - x : x + bubble.width - subject.x
      const length = clamp(reach, TAIL_MIN, TAIL_MAX)
      const lean = clamp(inward * Math.min(1, length / Math.max(reach, 1)), -Math.min(TAIL_LEAN_OUT, margin), length * 1.5)
      const tip = {
        x: left ? lean : bubble.width - lean,
        y: above ? bubble.height + length : -length,
      }

      const covered = Math.max(0, 8 - reach) * 4
      const cost = Math.hypot(x + tip.x - subject.x, y + tip.y - subject.y) + covered
      if (!best || cost < best.cost - 1) best = { x, y, tip, path: outline(bubble, tip, left, above), cost }
    }
  }

  const { cost: _, ...placement } = best!
  return placement
}
