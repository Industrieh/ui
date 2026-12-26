/** The few choices that change many variables at once. Each one keeps what can be read, readable. */
import { isLow, Look, measure, sideOf } from './checks'
import {
  contrast,
  fromOklch,
  luminance,
  over,
  type ReadColor,
  readPlain,
  type Rgba,
  toOklch,
  withLuminance,
  writeColor,
} from './color'
import {
  changed,
  defaultOf,
  readSides,
  type Theme,
  valueOf,
  type Values,
  VARIABLES,
  withSide,
  writeSides,
} from './values'

/** The grays: backgrounds, lines, texts. Not what tells a state, an owner or an action. */
const GRAYS =
  /^--color-(ground|bar|window|block|screen|head|well|hover|above|dialog|toast|tooltip|line|counter|ink|muted|control|button|button-hover|button-line|selected|track|switch-off|switch-knob|land|land-line|ray|ray-tip)$/

const grays = VARIABLES.map(({ name }) => name).filter((name) => GRAYS.test(name))

/** The strength of a tint at 100%. More would no longer be a gray. */
const STRONGEST = 0.06

export interface Tint {
  /** In degrees. */
  hue: number
  /** From 0, gray, to 100. */
  strength: number
}

/** Gives a hue to every gray. Their luminance stays the same, and so does every contrast. */
export function tint(values: Values, { hue, strength }: Tint, read: ReadColor): Values {
  const c = (strength / 100) * STRONGEST
  const tinted = (text: string) => {
    const color = read(text)
    if (!color) return text
    const { alpha } = color
    return writeColor({ ...withLuminance({ l: 0, c, h: hue }, luminance(color)), alpha })
  }
  const next = grays.map((name) => {
    const { light, dark, single } = readSides(valueOf(values, name))
    return [name, single ? tinted(dark) : writeSides({ light: tinted(light), dark: tinted(dark) })]
  })
  return changed({ ...values, ...Object.fromEntries(next) })
}

/** The tint of a theme, as far as its lines say it: there, no strength is too much for the screen. */
export function tintOf(values: Values, read: ReadColor): Tint {
  const color = new Look(values, read).color('line', 'dark')
  if (!color) return { hue: 250, strength: 0 }
  const { c, h } = toOklch(color)
  return { hue: Math.round(h), strength: Math.min(100, Math.round((c / STRONGEST) * 100)) }
}

const WHITE: Rgba = { red: 255, green: 255, blue: 255, alpha: 1 }
const BLACK: Rgba = { red: 0, green: 0, blue: 0, alpha: 1 }

/** A little more than what is asked for: the grays can take another tint later. */
const MARGIN = 1.05

/** The same color, darker or lighter until it is seen on every one of these backgrounds. */
function seenOn(color: Rgba, grounds: Rgba[], least: number, theme: Theme): Rgba {
  const { l, c, h } = toOklch(color)
  const step = theme === 'light' ? -0.01 : 0.01
  for (let i = 0; i <= 100; i += 1) {
    const next = i === 0 ? color : fromOklch({ l: l + i * step, c, h })
    // As it will be written: a rounded color can fall just under.
    const written = readPlain(writeColor(next)) ?? next
    if (grounds.every((ground) => contrast(written, over(ground, WHITE)) >= least * MARGIN))
      return written
  }
  return theme === 'light' ? BLACK : WHITE
}

/** The color of the main button and of what is chosen, from a single one, in both themes. */
export function mainColor(values: Values, color: Rgba, read: ReadColor): Values {
  const look = new Look(values, read)
  const opaque = { ...color, alpha: 1 }
  const colorsFor = (theme: Theme) => {
    const on = (...names: string[]) => names.flatMap((name) => look.surfaces(name, theme))
    // What is dark in both themes wears the dark value.
    const screens = theme === 'dark' ? on('screen', 'land') : []
    const action = seenOn(opaque, on('ground', 'block', 'above', 'dialog'), 3, theme)
    const text = contrast(action, WHITE) >= 4.5 ? WHITE : BLACK
    const { l, c, h } = toOklch(action)
    // Away from its text, which is read even better.
    const hover = fromOklch({ l: l + (text === WHITE ? -0.05 : 0.05), c, h })
    return {
      action,
      'action-hover': hover,
      'on-action': text,
      accent: seenOn(opaque, [...on('bar', 'block', 'head'), ...screens], 4.5, theme),
    }
  }
  const [light, dark] = [colorsFor('light'), colorsFor('dark')]
  const next = (Object.keys(light) as (keyof typeof light)[]).map((name) => [
    `--color-${name}`,
    writeSides({ light: writeColor(light[name]), dark: writeColor(dark[name]) }),
  ])
  return changed({ ...values, ...Object.fromEntries(next) })
}

/**
 * The same color, just dark or light enough to be read wherever it is used, or null when no
 * lightness is enough: the backgrounds are then the ones to change.
 */
export function repair(
  values: Values,
  front: string,
  theme: Theme,
  read: ReadColor,
): Values | null {
  const name = `--color-${front}`
  const color = new Look(values, read).color(front, theme)
  if (!color) return null
  const { l, c, h } = toOklch(color)
  for (let i = 1; i <= 100; i += 1)
    for (const lightness of [l - i / 100, l + i / 100]) {
      if (lightness < 0 || lightness > 1) continue
      const text = writeColor(fromOklch({ l: lightness, c, h }))
      const next = { ...values, [name]: withSide(valueOf(values, name), theme, text) }
      const low = measure(next, read, front).some(
        (check) => isLow(check) && sideOf(check) === theme,
      )
      if (!low) return changed(next)
    }
  return null
}

const RADII = VARIABLES.map(({ name }) => name).filter((name) => name.startsWith('--radius-'))

export const pixels = (value: string): number | null => {
  const [, number] = /^([\d.]+)(?:px)?$/.exec(value.trim()) ?? []
  return number === undefined ? null : Number(number)
}

/** Every radius at once, in percent of the default one. */
export function roundness(values: Values, percent: number): Values {
  const next = RADII.map((name) => [
    name,
    `${Math.round(((pixels(defaultOf(name)) ?? 0) * percent) / 100)}px`,
  ])
  return changed({ ...values, ...Object.fromEntries(next) })
}

/** As the radius of a box says it. */
export function roundnessOf(values: Values): number {
  const now = pixels(valueOf(values, '--radius-block'))
  const usual = pixels(defaultOf('--radius-block'))
  return now === null || !usual ? 100 : Math.round((now / usual) * 100)
}
