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

/** Where a color is in OKLab: how light, then its two axes. */
function lab([red, green, blue]: Channels): [light: number, a: number, b: number] {
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue)
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue)
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** The hue in OKLCH, in degrees. */
function hue(hex: string): number {
  const [, a, b] = lab(linear(hex))
  return (Math.atan2(b, a) * 180) / Math.PI
}

/** How far apart two hues are, from 0 to 180 degrees. */
export function hueGap(a: string, b: string): number {
  const gap = Math.abs(hue(a) - hue(b))
  return Math.min(gap, 360 - gap)
}

/**
 * What is left of the three channels for an eye without red cones, then without green ones: Machado,
 * Oliveira and Fernandes, 2009. One man out of twelve sees colors in about one of these ways.
 */
const COLORBLIND: [Channels, Channels, Channels][] = [
  [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
]

/** How far apart two colors stay for a colorblind reader. Below 8, they are easily mixed up. */
export function colorblindGap(a: string, b: string): number {
  const gaps = COLORBLIND.map((eye) => {
    const seen = (hex: string) => {
      const light = linear(hex)
      const [red, green, blue] = eye.map((row) =>
        Math.min(1, Math.max(0, row[0] * light[0] + row[1] * light[1] + row[2] * light[2])),
      ) as Channels
      return lab([red, green, blue])
    }
    const [x, y] = [seen(a), seen(b)]
    return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100
  })
  return Math.min(...gaps)
}
