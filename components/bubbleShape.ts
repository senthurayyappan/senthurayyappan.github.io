/** Geometry for the speech bubble: a hand-drawn balloon, extruded like the panels. */

type Point = [number, number]
/** Which side of the panel the bubble is on, and which of its corners has the tail. */
export type Side = 'top' | 'bottom'
export type Corner = 'left' | 'right'

export interface BubbleShape {
  /** The white face with its tail */
  face: string
  /** A second, looser pen line just inside the face, like the panels' sketched frame */
  sketch: string
  /** The visible sides, in drawing order */
  sides: { tone: 'side' | 'bottom'; path: string }[]
}

/** Slightly uneven on purpose. Clockwise from the corner after the tail. */
const RADII = [19, 22, 20]
export const TAIL_HEIGHT = 30

function curve(from: Point, control: Point, to: Point, steps = 12): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const at = (axis: 0 | 1) => (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * control[axis] + t ** 2 * to[axis]
    return [at(0), at(1)] as Point
  })
}

/**
 * The clean outline, clockwise. Drawn with the tail at the top left, where the left edge
 * runs on past the corner and curls over into a point, then mirrored for the other corners.
 */
function outline(width: number, height: number, side: Side, corner: Corner): Point[] {
  const [tr, br, bl] = RADII.map((radius) => Math.min(radius, height / 2))
  const tip: Point = [18, -TAIL_HEIGHT]
  const points = [
    ...curve(tip, [7, -3], [42, 0]),
    ...curve([width - tr, 0], [width, 0], [width, tr]),
    ...curve([width, height - br], [width, height], [width - br, height]),
    ...curve([bl, height], [0, height], [0, height - bl]),
    ...curve([0, Math.min(26, height / 2)], [-5, -26], tip, 18),
  ]
  const flipX = corner === 'right'
  const flipY = side === 'top'
  const placed = points.map(([x, y]): Point => [flipX ? width - x : x, flipY ? height - y : y])
  // One mirror turns the path around. Two turn it back.
  return flipX === flipY ? placed : placed.reverse()
}

/** Splits long edges, so that they can bend. */
function resample(points: Point[], spacing = 5): Point[] {
  return points.flatMap((point, i) => {
    const next = points[(i + 1) % points.length]
    const length = Math.hypot(next[0] - point[0], next[1] - point[1])
    if (length < 0.01) return []
    const steps = Math.max(1, Math.round(length / spacing))
    return Array.from({ length: steps }, (_, step): Point => [
      point[0] + ((next[0] - point[0]) * step) / steps,
      point[1] + ((next[1] - point[1]) * step) / steps,
    ])
  })
}

/** Moves each point along its outward normal by a slow wave, as an unsteady hand would. */
function wobble(points: Point[], inset: number, amplitude: number, phase: number): Point[] {
  const count = points.length
  return points.map((point, i) => {
    const before = points[(i + count - 1) % count]
    const after = points[(i + 1) % count]
    const dx = after[0] - before[0]
    const dy = after[1] - before[1]
    const length = Math.hypot(dx, dy) || 1
    // Whole numbers of waves, so the line meets itself where it started.
    const turn = (i / count) * Math.PI * 2
    const wave = 0.65 * Math.sin(turn * 5 + phase) + 0.35 * Math.sin(turn * 11 + phase * 2)
    const move = amplitude * wave - inset
    return [point[0] + (dy / length) * move, point[1] - (dx / length) * move]
  })
}

const toLine = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
const toPath = (points: Point[]) => `${toLine(points)}Z`

export function bubbleShape(width: number, height: number, side: Side, corner: Corner, depth: number): BubbleShape {
  const clean = resample(outline(width, height, side, corner))
  const face = wobble(clean, 0, 0.4, 1)
  const count = face.length

  // Extruding down and right shows the edges that face that way. An edge facing more to
  // the right than down belongs to the red side, the rest to the blue one below.
  const toneAt = (i: number) => {
    const [x, y] = face[i % count]
    const [nextX, nextY] = face[(i + 1) % count]
    const right = nextY - y
    const down = x - nextX
    if (right + down <= 0) return null
    return right > down ? 'side' as const : 'bottom' as const
  }

  const sides: BubbleShape['sides'] = []
  // Start where the tone changes, so that no run is cut in two.
  let start = 0
  while (start < count && toneAt(start) === toneAt(start + count - 1)) start += 1
  for (let i = start; i < start + count;) {
    const tone = toneAt(i)
    let end = i
    while (end < start + count && toneAt(end) === tone) end += 1
    if (tone && end > i) {
      const front = Array.from({ length: end - i + 1 }, (_, step) => face[(i + step) % count])
      const back = front.map(([x, y]): Point => [x + depth, y + depth]).reverse()
      sides.push({ tone, path: toPath([...front, ...back]) })
    }
    i = Math.max(end, i + 1)
  }

  // The path starts at the tip, so leaving the tail out gives one open line. Two lines
  // would clog the point.
  const sketch = wobble(clean, 2.4, 0.6, 3.4).filter(([, y]) => y > 0 && y < height)
  return { face: toPath(face), sketch: toLine(sketch), sides }
}
