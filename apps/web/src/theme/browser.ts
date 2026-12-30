/** What only a browser can say of a value: whether CSS reads it, and the color it gives. */
import { type ReadColor, readPlain, type Rgba } from './color'
import { isSafe, ownValue, resolve, SIDES, type Values } from './values'

const known = new Map<string, Rgba | null>()
let pixel: CanvasRenderingContext2D | null | undefined

/** One pixel, painted then read back: a name, `hsl()` and `oklch()` all become numbers. */
function paint(text: string): Rgba | null {
  // A variable that is not of the theme is accepted by CSS, then gives nothing.
  if (/\bvar\(/i.test(text) || !CSS.supports('color', text)) return null
  if (pixel === undefined) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    pixel = canvas.getContext('2d', { willReadFrequently: true })
  }
  if (!pixel) return null
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = text
  pixel.fillRect(0, 0, 1, 1)
  const [red = 0, green = 0, blue = 0, alpha = 0] = pixel.getImageData(0, 0, 1, 1).data
  return { red, green, blue, alpha: alpha / 255 }
}

export const readColor: ReadColor = (text) => {
  const plain = readPlain(text)
  if (plain) return plain
  const found = known.get(text)
  if (found !== undefined) return found
  const color = paint(text)
  known.set(text, color)
  return color
}

/** The property that a variable ends up in, and what it is called when it is wrong. */
const KINDS: [start: string, property: string, name: string][] = [
  ['--color-', 'color', 'a color'],
  ['--radius-', 'border-radius', 'a radius'],
  ['--shadow-', 'box-shadow', 'a shadow'],
  ['--background-image-', 'background-image', 'a gradient'],
  ['--blur-', 'filter', 'a length'],
  ['--drop-shadow-', 'filter', 'a light'],
  ['--opacity-', 'opacity', 'a share'],
  ['--font-', 'font-family', 'a list of fonts'],
]

/** What is wrong with a value, or null. It says it as the end of a sentence. */
export function wrongWith(values: Values, name: string, value: string): string | null {
  if (/[;{}]/.test(value)) return 'is not finished: something is not closed'
  if (/\burl\(/i.test(value)) return 'is an image: it stays in the file, but the preview has none'
  if (!isSafe(value)) return 'holds signs that a value cannot have'
  const [, property, kind] = KINDS.find(([start]) => name.startsWith(start)) ?? []
  // No blur and no light are both written this way, in the default theme.
  if (property === undefined || (property === 'filter' && value === 'initial')) return null
  const holds = SIDES.every((theme) => {
    const seen = resolve(values, value, theme)
    if (/\bvar\(/i.test(seen)) return false
    return CSS.supports(property, ownValue(name, seen))
  })
  return holds ? null : `is not ${kind}`
}
