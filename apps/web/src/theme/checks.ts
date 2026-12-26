/** Can it be read? Every text and every mark of a theme, on what is behind it. */
import pairs from '../../../../packages/ui-styles/contrast.json'
import { contrast, luminance, over, type ReadColor, type Rgba } from './color'
import { cut, resolve, type Theme, valueOf, type Values } from './values'

export interface Check {
  /** The theme it is seen in. A `Box` with `screen` is dark in both. */
  theme: Theme
  /** Short names: `muted`, on `head`. */
  front: string
  ground: string
  ratio: number
  /** What WCAG asks for: 4.5 for a text, 3 for a mark. */
  least: number
}

/** What shows through a surface when it is not opaque. `page` is the ground, with its image. */
const BEHIND: Record<string, string[]> = {
  bar: ['page'],
  window: ['page'],
  block: ['page'],
  head: ['block'],
  hover: ['block'],
  well: ['page', 'block'],
  selected: ['head', 'block'],
  counter: ['page', 'block', 'bar'],
  button: ['page', 'block', 'head'],
  'button-hover': ['page', 'block', 'head'],
  backdrop: ['page'],
  dialog: ['backdrop'],
  land: ['screen'],
}
/** The others are laid on the page, or on a box. */
const ANYWHERE = ['page', 'block']

/** Behind everything, when the ground itself lets something through: what a browser paints. */
const CANVAS: Record<Theme, Rgba> = {
  light: { red: 255, green: 255, blue: 255, alpha: 1 },
  dark: { red: 18, green: 18, blue: 18, alpha: 1 },
}

/** The darkest and the lightest: a text that is read on both is read on what is between them. */
function extremes(colors: Rgba[]): Rgba[] {
  const sorted = colors.toSorted((a, b) => luminance(a) - luminance(b))
  const ends = [sorted.at(0), sorted.at(-1)].filter((color) => color !== undefined)
  return sorted.length > 1 ? ends : sorted
}

/** In pixels from its center, and in degrees: what is smaller is a drawing, not a background. */
const SMALL = 64
const NARROW = 6

/**
 * A star, a lit window, the branch of a tree: a text can cross one, never sit on it. `parts` is what
 * is between the parentheses of the gradient. A size that is not in pixels grows with the page.
 */
function isDrawing(kind: string, parts: string[]): boolean {
  const [shape = ''] = parts
  if (kind === 'radial-gradient') {
    const size = /^(?:(?:circle|ellipse) )?([\d.]+)px(?: ([\d.]+)px)?(?= at |$)/i.exec(shape)
    return size !== null && Math.max(Number(size[1]), Number(size[2] ?? 0)) <= SMALL
  }
  // A wedge: nothing is left of it past its last angle.
  const end = /^transparent ([\d.]+)deg$/i.exec(parts.at(-1) ?? '')
  return kind === 'conic-gradient' && end !== null && Number(end[1]) <= NARROW
}

/** The colors of a gradient, or of several. */
function colorsIn(image: string, read: ReadColor): Rgba[] {
  return cut(image, ',').flatMap((part) => {
    const [, kind, inside] = /^([\w-]*gradient)\(([^]*)\)$/i.exec(part.trim()) ?? []
    if (kind === undefined || inside === undefined) return []
    const parts = cut(inside, ',').map((one) => one.trim())
    if (isDrawing(kind.toLowerCase(), parts)) return []
    return parts.flatMap((stop) => {
      // A stop is a color, then where it is: `#fff 20%`.
      const color = read(cut(stop, ' ')[0] ?? '')
      return color ? [color] : []
    })
  })
}

/** What a theme looks like, asked by name of color. */
export class Look {
  readonly #values: Values
  readonly #read: ReadColor
  readonly #surfaces = new Map<string, Rgba[]>()

  constructor(values: Values, read: ReadColor) {
    this.#values = values
    this.#read = read
  }

  /** A color as it is written, or null when it cannot be read. */
  color(name: string, theme: Theme): Rgba | null {
    return this.#read(resolve(this.#values, valueOf(this.#values, `--color-${name}`), theme))
  }

  /**
   * What the eye can see where this color is a background. `around` is the theme of the page: a
   * screen, always dark, can let a light page through.
   */
  surfaces(name: string, theme: Theme, around: Theme = theme): Rgba[] {
    const key = `${name} ${theme} ${around}`
    const known = this.#surfaces.get(key)
    if (known) return known
    const found = name === 'page' ? this.#page(around) : this.#laid(name, theme, around)
    this.#surfaces.set(key, found)
    return found
  }

  #page(theme: Theme): Rgba[] {
    const ground = this.color('ground', theme)
    if (!ground) return []
    const base = over(ground, CANVAS[theme])
    const image = resolve(this.#values, valueOf(this.#values, '--background-image-page'), theme)
    const lights = colorsIn(image, this.#read).map((color) => over(color, base))
    return extremes([base, ...lights])
  }

  #laid(name: string, theme: Theme, around: Theme): Rgba[] {
    if (name === 'ground') return this.surfaces('page', theme, around)
    const color = this.color(name, theme)
    if (!color) return []
    if (color.alpha >= 1) return [color]
    const behind = name === 'screen' ? ['page'] : (BEHIND[name] ?? ANYWHERE)
    return extremes(
      behind
        .flatMap((other) => this.surfaces(other, theme, around))
        .map((under) => over(color, under)),
    )
  }

  /** The lowest contrast of a color on a background, or null when one of them cannot be read. */
  ratio(front: string, ground: string, theme: Theme, around: Theme = theme): number | null {
    const color = this.color(front, theme)
    const surfaces = this.surfaces(ground, theme, around)
    if (!color || surfaces.length === 0) return null
    return Math.min(...surfaces.map((surface) => contrast(over(color, surface), surface)))
  }
}

interface Rule {
  least: number
  pairs: { fronts: string[]; grounds: string[] }[]
}

const each = ({ least, pairs: list }: Rule) =>
  list.flatMap(({ fronts, grounds }) =>
    fronts.flatMap((front) => grounds.map((ground) => ({ front, ground, least }))),
  )

const PAGE = [pairs.text, pairs.marks].flatMap(each)
const SCREEN = [pairs.screenText, pairs.screenMarks].flatMap(each)
const THEMES: Theme[] = ['light', 'dark']

/** Everything that is measured in a theme, the worst first. `only`: the pairs of one front color. */
export function measure(values: Values, read: ReadColor, only?: string): Check[] {
  const look = new Look(values, read)
  const asked = ({ front }: { front: string }) => only === undefined || front === only
  const found = THEMES.flatMap((theme) => [
    ...PAGE.filter(asked).map((pair) => ({
      ...pair,
      theme,
      ratio: look.ratio(pair.front, pair.ground, theme),
    })),
    ...SCREEN.filter(asked).map((pair) => ({
      ...pair,
      theme,
      ratio: look.ratio(pair.front, pair.ground, 'dark', theme),
    })),
  ])
  return found
    .flatMap(({ ratio, ...pair }) => (ratio === null ? [] : [{ ...pair, ratio }]))
    .toSorted((a, b) => a.ratio / a.least - b.ratio / b.least)
}

/** Rounded down: 4.49 never shows as 4.5, which would pass. */
export const shown = (ratio: number): string => (Math.floor(ratio * 10) / 10).toFixed(1)

export const isLow = ({ ratio, least }: Check): boolean => ratio < least

/** On what sits on a screen, the dark value is the one to change. */
export const sideOf = ({ ground, theme }: Check): Theme =>
  ground === 'screen' || ground === 'land' ? 'dark' : theme
