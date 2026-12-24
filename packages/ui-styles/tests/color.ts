/** What the eye makes of two colors, written `#RRGGBB`. */

type Channels = [red: number, green: number, blue: number]

/** The light of each channel, from 0 to 1. */
function linear(hex: string): Channels {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return [channel(1), channel(3), channel(5)]
}

function luminance(hex: string): number {
  const [red, green, blue] = linear(hex)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** The contrast of WCAG, from 1 to 21. The order does not matter. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** The hue in OKLCH, in degrees. */
function hue(hex: string): number {
  const [red, green, blue] = linear(hex)
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue)
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue)
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return (Math.atan2(b, a) * 180) / Math.PI
}

/** How far apart two hues are, from 0 to 180 degrees. */
export function hueGap(a: string, b: string): number {
  const gap = Math.abs(hue(a) - hue(b))
  return Math.min(gap, 360 - gap)
}
