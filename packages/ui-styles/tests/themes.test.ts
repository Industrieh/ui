import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { accents, heroui, herouiColors, palette, tokensCss, type Theme } from '../scripts/themes.ts'

const THEMES: Theme[] = ['dark', 'light']
const ACCENTS = [undefined, ...Object.keys(accents)]
const css = readFileSync(join(import.meta.dir, '../src/components.css'), 'utf8')

/** The rules of a part of components.css: the selector, then what it sets. */
const rules = (part: string) =>
  [...part.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1]!, m[2]!] as const)

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].toSorted((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

const pairs = (fronts: string[], grounds: string[]) =>
  fronts.flatMap((front) => grounds.map((ground) => [front, ground] as const))

/** What tokens.css sets for one wish of the reader, by name. */
function wish(query: string): Map<string, string> {
  const tokens = tokensCss()
  const start = tokens.indexOf(`@media (${query})`)
  expect(start).toBeGreaterThan(0)
  const block = tokens.slice(start, tokens.indexOf('\n}', start))
  return new Map([...block.matchAll(/--ih-([\w-]+): (.+) !important;/g)].map((m) => [m[1]!, m[2]!]))
}

/** The same colors when the reader asks for more contrast: each change points to another token. */
function stronger(colors: Record<string, string>): Record<string, string> {
  const changes = [...wish('prefers-contrast: more')].map(([name, value]) => [
    name,
    colors[value.slice('var(--ih-'.length, -1)]!,
  ])
  return { ...colors, ...Object.fromEntries(changes) }
}

describe.each([
  ...THEMES.map((theme) => [theme, 'as it comes'] as const),
  ...THEMES.map((theme) => [theme, 'more contrast'] as const),
])('%s theme, %s', (theme, ask) => {
  describe.each(ACCENTS)('accent %s', (accent) => {
    const c = ask === 'more contrast' ? stronger(palette(theme, accent)) : palette(theme, accent)

    // Text: every color of words, on every background it is written on.
    test.each([
      ...pairs(
        ['ink', 'muted'],
        ['ground', 'bar', 'block', 'head', 'well', 'hover', 'button', 'button-hover', 'selected'],
      ),
      ...pairs(['ok', 'warn', 'danger'], ['ground', 'block', 'head', 'hover']),
      ...['ok', 'warn', 'danger'].flatMap((state) => pairs(['ink', state], [`${state}-ground`])),
      ...pairs(['danger'], ['button', 'button-hover']),
      ...pairs(['accent'], ['bar', 'block', 'head']),
      ...pairs(['on-action'], ['action', 'action-hover']),
      ...pairs(['on-danger'], ['danger']),
      ...pairs(['code-keyword', 'code-string', 'code-name', 'code-property'], ['block', 'head']),
    ])('%s is readable on %s', (text, ground) => {
      expect(contrast(c[text]!, c[ground]!)).toBeGreaterThanOrEqual(4.5)
    })

    // The rest: what must be seen to use a control or to read a bar.
    test.each([
      // The outline of a field, a switch, a check box, a segment that is on.
      ...pairs(['control'], ['ground', 'block', 'head', 'well', 'button']),
      // What is on, and its mark.
      ...pairs(['action'], ['ground', 'block']),
      ...pairs(['on-action'], ['action']),
      ...pairs(['switch-knob'], ['switch-off']),
      // The parts of a Progress and its limit, the days of HealthBars.
      ...pairs(['ok-bar', 'warn-bar', 'danger', 'muted', 'ink'], ['track', 'block']),
    ])('%s is seen on %s', (mark, ground) => {
      expect(contrast(c[mark]!, c[ground]!)).toBeGreaterThanOrEqual(3)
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
      const h = herouiColors(theme, accent)
      expect(contrast(h[`${name}-foreground`]!, h[name]!)).toBeGreaterThanOrEqual(4.5)
    })
  })
})

// A screen stays dark in both themes, so its marks only have to be seen there.
test.each(ACCENTS)('a screen is readable, accent %s', (accent) => {
  const c = palette('dark', accent)
  for (const text of ['ink', 'muted', 'accent'])
    expect(contrast(c[text]!, c.land!)).toBeGreaterThanOrEqual(4.5)
  for (const mark of ['ray', 'ray-tip', 'accent'])
    expect(contrast(c[mark]!, c.block!)).toBeGreaterThanOrEqual(3)
})

// With more contrast, a counter and an avatar lose their background for an outline.
test.each(THEMES)('a counter is readable, %s', (theme) => {
  const c = palette(theme)
  expect(contrast(c.ink!, c.line!)).toBeGreaterThanOrEqual(4.5)
})

test.each(THEMES)('more contrast, %s: every line is seen, and no text is gray', (theme) => {
  const c = stronger(palette(theme))
  for (const line of ['line', 'button-line', 'ok-line', 'warn-line', 'danger-line'])
    expect(contrast(c[line]!, c.block!)).toBeGreaterThanOrEqual(3)
  expect(c.muted).toBe(c.ink)
})

test('a high contrast theme decides every color, except the ones that carry a meaning', () => {
  const forced = wish('forced-colors: active')
  const system = new Set(['Canvas', 'CanvasText', 'Highlight', 'HighlightText', 'GrayText'])
  expect([...forced.values()].filter((value) => !system.has(value))).toEqual([])
  const meaning = /^((on-)?(ok|warn|danger)(-|$)|identity-|code-|logo-eye$)/
  const left = Object.keys(palette('dark')).filter((name) => !forced.has(name))
  expect(left.filter((name) => !meaning.test(name))).toEqual([])
})

// There, the system paints a band behind each text, in the color of the page: a text written on
// Highlight is lost, and one on a white pill is ugly. Its element refuses the band, or drops the
// background.
test('in a high contrast theme, no text sits on a background of its own by accident', () => {
  const asked = css.indexOf('@media(prefers-contrast:more)')
  const forced = wish('forced-colors: active')
  const full = rules(css.slice(0, asked))
    .filter(([, rule]) => /(^|;)color:/.test(rule))
    .filter(([, rule]) => {
      const name = /background:var\(--ih-([\w-]+)\)/.exec(rule)?.[1]
      return name !== undefined && (forced.get(name) ?? 'Canvas') !== 'Canvas'
    })
    .flatMap(([selector]) => /\.(ih-(?!root)[\w-]+)/.exec(selector)?.[1] ?? [])
  expect(full).toContain('ih-btn--primary')
  expect(full).toContain('ih-counter')
  const handled = rules(css.slice(asked))
    .filter(([, rule]) => /forced-color-adjust:none|background:none/.test(rule))
    .map(([selector]) => selector)
    .join(' ')
  expect(full.filter((name) => !handled.includes(`.${name}`))).toEqual([])
})

// What is on is painted in Highlight there, and a ring of the usual color is lost on it.
test('in a high contrast theme, the focus is seen on what is on', () => {
  const forced = rules(css.slice(css.indexOf('@media(forced-colors:active){')))
  const classes = (part: string) =>
    forced
      .filter(([, rule]) => rule.includes(part))
      .flatMap(([selector]) => selector.match(/\.ih-[\w-]+/g) ?? [])
  // Highlight is how these two show the focus, and the ring of a day is outside of it.
  const without = new Set(['.ih-option', '.ih-date__part', '.ih-day'])
  const on = classes('background:Highlight').filter((name) => !without.has(name))
  expect(on).toContain('.ih-wtab--on')
  expect(on.filter((name) => !classes('outline-color:HighlightText').includes(name))).toEqual([])
})

// Only the tokens know the themes: without data-theme, an app follows the one of the computer.
test('no component asks which theme is on', () => {
  expect(css).not.toContain('data-theme')
})

test('nothing is forced on an app, except to stop what moves', () => {
  const forced = css.split('\n').filter((line) => line.includes('!important'))
  expect(
    forced.filter((line) => !line.startsWith('@media(prefers-reduced-motion:reduce)')),
  ).toEqual([])
})

test('components hard-code no color, except shadows and the dialog backdrop', () => {
  expect(css.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([])
  const shadows = css.match(/[^;{]*rgb\([^;}]*/g) ?? []
  expect(shadows.filter((rule) => !/^(box-shadow|background:rgb\(6 8 10)/.test(rule))).toEqual([])
})

test('every variable in use exists', () => {
  // The tokens, and the few variables a component sets for itself.
  const defined = tokensCss() + css
  const used = new Set([...css.matchAll(/var\((--ih-[\w-]+)/g)].map((m) => m[1]!))
  expect([...used].filter((name) => !defined.includes(`${name}:`))).toEqual([])
})

test('a token is only changed under its full name', () => {
  const set = [...css.matchAll(/[{;]\s*--([\w-]+):/g)].map((m) => m[1]!)
  const defined = tokensCss()
  expect(set.filter((name) => defined.includes(`--ih-${name}:`))).toEqual([])
  // On a phone, the controls are taller.
  expect(css).toContain('.ih-root{--ih-control-height:var(--ih-control-height-touch)}')
})

test('an accent never touches the state colors', () => {
  for (const { dark, light } of Object.values(accents)) {
    const names = new Set([...Object.keys(dark), ...Object.keys(light)])
    expect([...names].toSorted()).toEqual(['accent', 'action', 'action-hover', 'on-action'])
  }
})

test('the HeroUI theme of an app keeps its accent', () => {
  expect(heroui('violet')).toContain(`--accent: ${accents.violet!.dark.action}`)
})

/** The hue of a color in OKLCH, in degrees. */
function hue(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360
}

const apart = (x: number, y: number) => Math.min(Math.abs(x - y), 360 - Math.abs(x - y))

describe.each(THEMES)('identity colors, %s theme', (theme) => {
  const c = palette(theme)
  const identity = Object.keys(c).filter((name) => name.startsWith('identity-'))

  test('there are five', () => {
    expect(identity).toEqual(['identity-1', 'identity-2', 'identity-3', 'identity-4', 'identity-5'])
  })

  test.each(['identity-1', 'identity-2', 'identity-3', 'identity-4', 'identity-5'])(
    '%s is seen on the page, in a box and on a screen',
    (name) => {
      const dark = palette('dark')
      for (const ground of [c.ground!, c.block!, ...(theme === 'dark' ? [dark.land!] : [])])
        expect(contrast(c[name]!, ground)).toBeGreaterThanOrEqual(3)
    },
  )

  // Far from the states and from the eye of the logo, so a mark is never read as one.
  test.each(['ok', 'warn', 'danger', 'logo-eye'])('none is close to %s', (state) => {
    for (const name of identity)
      expect(apart(hue(c[name]!), hue(c[state]!))).toBeGreaterThanOrEqual(30)
  })

  test('no two have the same hue', () => {
    const hues = identity.map((name) => hue(c[name]!))
    for (const [i, x] of hues.entries())
      for (const y of hues.slice(i + 1)) expect(apart(x, y)).toBeGreaterThanOrEqual(28)
  })
})

describe.each(THEMES)('code colors, %s theme', (theme) => {
  const c = palette(theme)
  const code = Object.keys(c).filter((name) => name.startsWith('code-'))

  // Code is full of words: none of them may look like a success or an error.
  test.each(['ok', 'warn', 'danger', 'logo-eye'])('none is close to %s', (state) => {
    expect(code).toHaveLength(4)
    for (const name of code) expect(apart(hue(c[name]!), hue(c[state]!))).toBeGreaterThanOrEqual(30)
  })
})
