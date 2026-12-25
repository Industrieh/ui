export interface Point {
  x: number
  y: number
}

const RADIANS = Math.PI / 180

/** A point of a circle. The angle is in degrees, clockwise from the top. */
export function onCircle(center: Point, radius: number, angle: number): Point {
  return {
    x: center.x + radius * Math.sin(angle * RADIANS),
    y: center.y - radius * Math.cos(angle * RADIANS),
  }
}

/** The angle of a point seen from the center of a circle, from -180 to 180: 0 at the top. */
export function angleOf(center: Point, point: Point): number {
  return Math.atan2(point.x - center.x, center.y - point.y) / RADIANS
}

/** A number of a drawing, to one decimal: finer than a screen shows, and short in the page. */
export function short(value: number): string {
  return value.toFixed(1)
}

/** A straight line, for the `d` of a `<path>`. */
export function line(from: Point, to: Point): string {
  return `M${short(from.x)} ${short(from.y)}L${short(to.x)} ${short(to.y)}`
}
