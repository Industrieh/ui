/** Colors as numbers: read, mixed, compared, and moved without losing their contrast. */

/** Each channel from 0 to 255, and `alpha` from 0 to 1. */
export interface Rgba {
  red: number
  green: number
  blue: number
  alpha: number
}

/** Lightness from 0 to 1, strength from 0 to about 0.4, hue in degrees. */
export interface Oklch {
  l: number
  c: number
  h: number
}

/** Reads a color of CSS, or null. The browser reads the ones that are not here. */
export type ReadColor = (text: string) => Rgba | null

const HEX = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i
const RGB = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+)(%)?)?\s*\)$/i

/** `#1f6feb`, `#1f6feb80` and `rgb(31 111 235 / 0.5)`: how the colors of a theme are written. */
export const readPlain: ReadColor = (text) => {
  const hex = HEX.exec(text.trim())?.[1]
  if (hex) {
    const long = hex.length < 6 ? [...hex].map((digit) => digit + digit).join('') : hex
    const at = (start: number) => Number.parseInt(long.slice(start, start + 2) || 'ff', 16)
    return { red: at(0), green: at(2), blue: at(4), alpha: at(6) / 255 }
  }
  const [, red, green, blue, alpha, percent] = RGB.exec(text.trim()) ?? []
  if (red === undefined) return null
  return {
    red: Number(red),
    green: Number(green),
    blue: Number(blue),
    alpha: alpha === undefined ? 1 : Number(alpha) / (percent ? 100 : 1),
  }
}

const hexOf = (channel: number) =>
  Math.round(Math.min(255, Math.max(0, channel)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase()

/** `#1F6FEB`, without what lets the background through. */
export const toHex = ({ red, green, blue }: Rgba): string =>
  `#${hexOf(red)}${hexOf(green)}${hexOf(blue)}`

/** As a theme writes it: `#1F6FEB`, or `rgb(31 111 235 / 0.5)`. */
export function writeColor(color: Rgba): string {
  if (color.alpha >= 1) return toHex(color)
  const channels = [color.red, color.green, color.blue].map(Math.round).join(' ')
  return `rgb(${channels} / ${Math.round(color.alpha * 100) / 100})`
}

/** What the eye sees of a color laid on another one. */
export function over(top: Rgba, under: Rgba): Rgba {
  const mix = (a: number, b: number) => a * top.alpha + b * (1 - top.alpha)
  return {
    red: mix(top.red, under.red),
    green: mix(top.green, under.green),
    blue: mix(top.blue, under.blue),
    alpha: 1,
  }
}

function toLinear(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

const fromLinear = (value: number) =>
  255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055)

export function luminance({ red, green, blue }: Rgba): number {
  return 0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue)
}

/** The contrast of WCAG, from 1 to 21. The order does not matter. */
export function contrast(a: Rgba, b: Rgba): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export function toOklch(color: Rgba): Oklch {
  const [red, green, blue] = [toLinear(color.red), toLinear(color.green), toLinear(color.blue)]
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue)
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue)
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  }
}

function channelsOf({ l, c, h }: Oklch): [red: number, green: number, blue: number] {
  const [a, b] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
  ]
}

const fits = (color: Oklch) =>
  channelsOf(color).every((value) => value >= -0.0005 && value <= 1.0005)

/** The value from `low` to `high` where the answer turns from yes to no. */
function turning(low: number, high: number, holds: (value: number) => boolean): number {
  let [from, to] = [low, high]
  for (let i = 0; i < 24; i += 1) {
    const middle = (from + to) / 2
    if (holds(middle)) from = middle
    else to = middle
  }
  return from
}

/** Back to a color of the screen. One that is too strong for it is made weaker, not another hue. */
export function fromOklch(color: Oklch): Rgba {
  const l = Math.min(1, Math.max(0, color.l))
  const c = fits({ ...color, l })
    ? color.c
    : turning(0, color.c, (weaker) => fits({ ...color, l, c: weaker }))
  const [red, green, blue] = channelsOf({ l, c, h: color.h }).map((value) =>
    fromLinear(Math.min(1, Math.max(0, value))),
  )
  return { red: red ?? 0, green: green ?? 0, blue: blue ?? 0, alpha: 1 }
}

/** The same hue and strength, with this luminance: every contrast stays what it was. */
export function withLuminance({ c, h }: Oklch, wanted: number): Rgba {
  const l = turning(0, 1, (lightness) => luminance(fromOklch({ l: lightness, c, h })) <= wanted)
  return fromOklch({ l, c, h })
}
