import { describe, expect, test } from 'bun:test'

import rules from '../contrast.json'
import { readRules } from '../scripts/components.ts'
import {
  accentCss,
  accents,
  colorIn,
  heroui,
  herouiColors,
  palette,
  type Palette,
  type Theme,
  tokensCss,
} from '../scripts/themes.ts'
import { colorblindGap, contrast, hueGap } from './color.ts'

const THEMES: Theme[] = ['dark', 'light']
const ACCENTS = [undefined, ...Object.keys(accents)]

/** The contrast between two colors of a palette, by name. */
const between = (colors: Palette, a: string, b: string) =>
  contrast(colorIn(colors, a), colorIn(colors, b))

/** The pairs that the theme editor of the site measures too. */
const pairs = ({ pairs: list }: (typeof rules)['text']) =>
  list.flatMap(({ fronts, grounds }) =>
    fronts.flatMap((front) => grounds.map((ground) => [front, ground] as const)),
  )

/** What tokens.css changes for one wish of the reader, by name of token. */
function wish(query: string): Map<string, string> {
  const rule = readRules(tokensCss()).find(({ conditions }) =>
    conditions.includes(`@media (${query})`),
  )
  if (!rule) throw new Error(`nothing for ${query}`)
  return new Map(
    rule.declarations.map(([property, value]) => [
      property.replace('--ih-', ''),
      value.replace(' !important', ''),
    ]),
  )
}

/** The same colors when the reader asks for more contrast: each change points to another token. */
function stronger(colors: Palette): Palette {
  const changes = [...wish('prefers-contrast: more')].map(([name, value]) => [
    name,
    colorIn(colors, value.slice('var(--ih-'.length, -1)),
  ])
  return { ...colors, ...Object.fromEntries(changes) }
}

describe.each([
  ...THEMES.map((theme) => [theme, 'as it comes'] as const),
  ...THEMES.map((theme) => [theme, 'more contrast'] as const),
])('%s theme, %s', (theme, ask) => {
  describe.each(ACCENTS)('accent %s', (accent) => {
    const usual = palette(theme, accent)
    const colors = ask === 'more contrast' ? stronger(usual) : usual

    // Text: every color of words, on every background it is written on.
    test.each(pairs(rules.text))('%s is readable on %s', (text, ground) => {
      expect(between(colors, text, ground)).toBeGreaterThanOrEqual(rules.text.least)
    })

    // The rest: what must be seen to use a control or to read a bar.
    test.each(pairs(rules.marks))('%s is seen on %s', (mark, ground) => {
      expect(between(colors, mark, ground)).toBeGreaterThanOrEqual(rules.marks.least)
    })

    test.each([
      'accent',
      'default',
      'success',
      'warning',
      'danger',
      'surface',
      'overlay',
      'segment',
    ])('HeroUI: text is readable on %s', (name) => {
      const heroColors = herouiColors(theme, accent)
      expect(between(heroColors, `${name}-foreground`, name)).toBeGreaterThanOrEqual(4.5)
    })
  })
})

// A screen stays dark in both themes, so its marks only have to be seen there.
describe.each(ACCENTS)('a screen, accent %s', (accent) => {
  const colors = palette('dark', accent)
  test.each(pairs(rules.screenText))('%s is readable on %s', (text, ground) => {
    expect(between(colors, text, ground)).toBeGreaterThanOrEqual(rules.screenText.least)
  })
  test.each(pairs(rules.screenMarks))('%s is seen on %s', (mark, ground) => {
    expect(between(colors, mark, ground)).toBeGreaterThanOrEqual(rules.screenMarks.least)
  })
})

test.each(THEMES)('more contrast, %s: every line is seen, and no text is gray', (theme) => {
  const colors = stronger(palette(theme))
  for (const line of ['line', 'button-line', 'ok-line', 'warn-line', 'danger-line'])
    expect(between(colors, line, 'block')).toBeGreaterThanOrEqual(3)
  expect(colors.muted).toBe(colorIn(colors, 'ink'))
})

test('a high contrast theme decides every color, except the ones that carry a meaning', () => {
  const forced = wish('forced-colors: active')
  const system = new Set(['Canvas', 'CanvasText', 'Highlight', 'HighlightText', 'GrayText'])
  expect([...forced.values()].filter((value) => !system.has(value))).toEqual([])
  // The system keeps the transparency of what is behind a dialog, and picks its color.
  const meaning = /^((on-)?(ok|warn|danger)(-|$)|identity-|code-|logo-eye$|backdrop$)/
  const left = Object.keys(palette('dark')).filter((name) => !forced.has(name))
  expect(left.filter((name) => !meaning.test(name))).toEqual([])
})

test('an accent never touches the state colors', () => {
  for (const { dark, light } of Object.values(accents)) {
    const names = new Set([...Object.keys(dark), ...Object.keys(light)])
    expect([...names].toSorted()).toEqual(['accent', 'action', 'action-hover', 'on-action'])
  }
})

test('the HeroUI theme of an app keeps its accent', () => {
  expect(heroui('violet')).toContain(`--accent: ${palette('dark', 'violet').action}`)
})

test('HeroUI and our components cast the same shadow', () => {
  const root = readRules(tokensCss()).find(({ selector }) => selector === ':where(:root)')
  const shadow = new Map(root?.declarations).get('--ih-shadow-above')
  expect(shadow).toBeDefined()
  for (const theme of THEMES) expect(herouiColors(theme)['overlay-shadow']).toBe(shadow)
})

test('an accent that does not exist is refused, wherever it is asked for', () => {
  for (const build of [accentCss, heroui, (name: string) => palette('dark', name)])
    expect(() => build('beige')).toThrow('unknown accent: beige')
  expect(() => colorIn(palette('dark'), 'beige')).toThrow('unknown color: beige')
})

const IDENTITY = ['identity-1', 'identity-2', 'identity-3', 'identity-4', 'identity-5']
/** Colors that mean something: no other one may be read as one of them. */
const MEANING = ['ok', 'warn', 'danger', 'logo-eye']

const namesOf = (colors: Palette, start: string) =>
  Object.keys(colors).filter((name) => name.startsWith(start))

describe.each(THEMES)('identity colors, %s theme', (theme) => {
  const colors = palette(theme)

  test('there are five', () => {
    expect(namesOf(colors, 'identity-')).toEqual(IDENTITY)
  })

  test.each(MEANING)('none is close to %s', (meaning) => {
    for (const name of IDENTITY)
      expect(hueGap(colorIn(colors, name), colorIn(colors, meaning))).toBeGreaterThanOrEqual(30)
  })

  // In a chart, two lines get two colors that follow each other.
  test('two that follow each other are told apart by a colorblind reader', () => {
    const list = IDENTITY.map((name) => colorIn(colors, name))
    for (const [i, one] of list.slice(1).entries())
      expect(colorblindGap(list[i]!, one)).toBeGreaterThanOrEqual(8)
  })

  test('no two have the same hue', () => {
    const list = IDENTITY.map((name) => colorIn(colors, name))
    for (const [i, one] of list.entries())
      for (const other of list.slice(i + 1)) expect(hueGap(one, other)).toBeGreaterThanOrEqual(28)
  })
})

describe.each(THEMES)('code colors, %s theme', (theme) => {
  const colors = palette(theme)
  const code = namesOf(colors, 'code-')

  // Code is full of words: none of them may look like a success or an error.
  test.each(MEANING)('none is close to %s', (meaning) => {
    expect(code).toHaveLength(4)
    for (const name of code)
      expect(hueGap(colorIn(colors, name), colorIn(colors, meaning))).toBeGreaterThanOrEqual(30)
  })
})
