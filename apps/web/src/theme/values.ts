/** A theme, as the editor holds it: read from a file, changed, written back. */
import { ownName, THEME, type Theme } from '../../../../packages/ui-styles/scripts/themes'

export type { Theme }
export { ownName, THEME }

/** The two sides of a theme, in the order of `light-dark()`. */
export const SIDES: readonly Theme[] = ['light', 'dark']

/** What a theme changes, by name of variable: `--color-block`. The rest keeps its default value. */
export type Values = Readonly<Record<string, string>>

export const VARIABLES = THEME.flatMap((group) => group.variables)

const DEFAULTS = new Map(VARIABLES.map(({ name, value }) => [name, value]))

export const defaultOf = (name: string): string => DEFAULTS.get(name) ?? ''
export const valueOf = (values: Values, name: string): string => values[name] ?? defaultOf(name)

/** Whether two themes change the same variables, in the same way. */
export const isSameTheme = (one: Values, other: Values): boolean =>
  Object.keys(one).length === Object.keys(other).length &&
  Object.entries(one).every(([name, value]) => other[name] === value)

/** `block` for `--color-block`: how a color is called on the site. */
export const shortName = (name: string): string => name.replace(/^--(color-)?/, '')

const PAIRS: Record<string, string> = { '(': ')', '{': '}' }

/**
 * Cuts a text at a sign, but not inside parentheses, braces or quotes: `light-dark(a, b), c` holds
 * two parts for a comma.
 */
export function cut(text: string, sign: string): string[] {
  const parts: string[] = []
  const closing: string[] = []
  let quote = ''
  let start = 0
  for (const [i, char] of [...text].entries()) {
    if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (char in PAIRS) closing.push(PAIRS[char] ?? '')
    else if (char === closing.at(-1)) closing.pop()
    else if (char === sign && closing.length === 0) {
      parts.push(text.slice(start, i))
      start = i + 1
    }
  }
  return [...parts, text.slice(start)]
}

/** The end of the block that opens at this brace. */
function endOfBlock(css: string, open: number): number {
  let depth = 0
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1
    if (css[i] === '}') depth -= 1
    if (depth === 0) return i
  }
  return css.length
}

/** What is inside the `@theme` blocks, and what is around them. */
function themeBlocks(css: string): { inside: string; around: string } {
  let inside = ''
  let around = ''
  let at = 0
  for (const match of css.matchAll(/@theme\b[^{;]*\{/g)) {
    if (match.index < at) continue
    const open = match.index + match[0].length - 1
    const end = endOfBlock(css, open)
    around += css.slice(at, match.index)
    inside += `${css.slice(open + 1, end)};`
    at = end + 1
  }
  return { inside, around: around + css.slice(at) }
}

const flat = (value: string) => value.replaceAll(/\s+/g, ' ').trim()
const same = (a: string, b: string) => flat(a).toLowerCase() === flat(b).toLowerCase()

export interface Reading {
  values: Values
  /** Names that are not in the list: Tailwind would say nothing, and nothing would change. */
  unknown: string[]
  /** There are rules, or other blocks, that a theme cannot hold. */
  extra: boolean
}

/** Reads a theme file. Lines alone, without `@theme` around them, are read too. */
export function readTheme(css: string): Reading {
  const text = css.replaceAll(/\/\*[^]*?(\*\/|$)/g, '')
  const { inside, around } = themeBlocks(text)
  const rest = around.replaceAll(/@(import|source|charset)\b[^;]*(;|$)/g, '').trim()
  const alone = inside === '' && !rest.includes('{')
  const lines = cut(alone ? rest : inside, ';')

  const values: Record<string, string> = {}
  const unknown = new Set<string>()
  let extra = !alone && rest !== ''
  for (const line of lines) {
    const [, name, value] = /^\s*(--[\w*-]+)\s*:([^]*)$/.exec(line) ?? []
    if (name === undefined || value === undefined || /[{}]/.test(value)) {
      if (line.trim()) extra = true
      continue
    }
    if (!DEFAULTS.has(name)) unknown.add(name)
    else values[name] = flat(value)
  }
  return { values: changed(values), unknown: [...unknown], extra }
}

/** Without the lines that say what is already the default. */
export function changed(values: Values): Values {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([name, value]) => value !== '' && value !== 'initial' && !same(value, defaultOf(name)),
    ),
  )
}

/** The file of a theme: only what it changes, in the order of the default theme. */
export function writeTheme(values: Values): string {
  const groups = THEME.flatMap(({ title, variables }) => {
    const lines = variables
      .filter(({ name }) => values[name] !== undefined)
      .map(({ name }) => `  ${name}: ${values[name]};`)
    return lines.length > 0 ? [`  /* ${title} */\n${lines.join('\n')}`] : []
  })
  const body = groups.length > 0 ? groups.join('\n\n') : '  /* Nothing changed yet. */'
  return `/* A theme for the components of Industrieh.\n   Import it after their styles. */\n@theme {\n${body}\n}\n`
}

/**
 * What can go in a page as it is. A theme can come from a link that anyone wrote: nothing in it may
 * close the rule it is in, nor load something from elsewhere.
 */
export const isSafe = (value: string): boolean =>
  !/[{}<>;\\@]|\/\*|\b(url|src|image|image-set|-webkit-image-set)\(/i.test(value)

/** What Tailwind gives to the components when it builds an app with this theme. */
function linesOf(values: Values): string {
  return Object.entries(values)
    .filter(([, value]) => isSafe(value))
    .map(([name, value]) => {
      const given = name.startsWith('--blur-') ? `blur(${value})` : value
      const own = `${ownName(name)}: ${given};`
      // The colors of Tailwind point to these. The rest has to be told to its classes too.
      return name.startsWith('--color-') ? own : `${own} ${name}: ${value};`
    })
    .join(' ')
}

/** The theme as the preview wears it. */
export const previewCss = (values: Values): string =>
  `@layer theme { :root:root, [data-theme] { ${linesOf(values)} } }`

/**
 * A theme that the site wears when `data-look` says so, on `<html>` or on a sample. The attributes
 * are written several times to weigh more than `tailwind.css`, and a `data-look` more than the
 * `data-theme` of a sample, in a page that wears another theme.
 */
export const lookCss = (id: string, values: Values): string =>
  `@layer theme { [data-look='${id}'][data-look][data-look], :where([data-look='${id}']) [data-theme][data-theme] { ${linesOf(values)} } }`

/** The color of each theme. `single`: one color, written once, for both. */
export function readSides(value: string): Record<Theme, string> & { single: boolean } {
  const inside = /^light-dark\(([^]*)\)$/i.exec(value.trim())?.[1]
  const [light, dark, ...more] = inside === undefined ? [] : cut(inside, ',')
  if (light === undefined || dark === undefined || more.length > 0)
    return { light: value, dark: value, single: true }
  return { light: light.trim(), dark: dark.trim(), single: false }
}

export const writeSides = ({ light, dark }: Record<Theme, string>): string =>
  `light-dark(${light}, ${dark})`

/** A value with another color in one of the two themes. */
export function withSide(value: string, theme: Theme, color: string): string {
  const sides = readSides(value)
  const light = theme === 'light' ? color : sides.light
  const dark = theme === 'dark' ? color : sides.dark
  return light === dark ? light : writeSides({ light, dark })
}

/** The start and the end of a call in a text: `light-dark(…)`, `var(…)`. */
function findCall(
  text: string,
  name: string,
): { start: number; end: number; inside: string } | null {
  const start = text.search(new RegExp(String.raw`(?<![\w-])${name}\(`, 'i'))
  if (start < 0) return null
  const open = start + name.length
  let depth = 0
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '(') depth += 1
    if (text[i] === ')') depth -= 1
    if (depth === 0) return { start, end: i + 1, inside: text.slice(open + 1, i) }
  }
  return null
}

/** A value as one theme sees it: each `light-dark()` and each color of the theme, replaced. */
export function resolve(values: Values, value: string, theme: Theme, depth = 0): string {
  // A theme can point to itself, and never end.
  if (depth > 40) return value
  const sides = findCall(value, 'light-dark')
  if (sides) {
    const [light = '', dark = ''] = cut(sides.inside, ',')
    const side = (theme === 'light' ? light : dark).trim()
    const next = value.slice(0, sides.start) + side + value.slice(sides.end)
    return resolve(values, next, theme, depth + 1)
  }
  const call = findCall(value, 'var')
  const name =
    call?.inside
      .split(',')[0]
      ?.trim()
      .replace(/^--ih-/, '--color-') ?? ''
  if (!call || !DEFAULTS.has(name)) return value
  const next = value.slice(0, call.start) + valueOf(values, name) + value.slice(call.end)
  return resolve(values, next, theme, depth + 1)
}
