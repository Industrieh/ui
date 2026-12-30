import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { componentFiles, componentsCss, readRules, type CssRule } from '../scripts/components.ts'
import { tokensCss } from '../scripts/themes.ts'
import design from '../tokens.json'

const css = componentsCss()
const rules = readRules(css)
const tokens = readRules(tokensCss())

const under = (rule: CssRule, query: string) => rule.conditions.some((c) => c.includes(query))

/** What a rule sets for a property. */
const valueOf = (rule: CssRule, property: string) =>
  rule.declarations.find(([name]) => name === property)?.[1]

/** Where the rule of a selector is in the sheet, or -1. */
const placeOf = (selector: string) => rules.findIndex((rule) => rule.selector === selector)

const classesOf = (rule: CssRule) => rule.selector.match(/\.ih-[\w-]+/g) ?? []

/** A rule for a reader who asked for more contrast. */
const isAdapted = (rule: CssRule) =>
  under(rule, 'prefers-contrast: more') || under(rule, 'forced-colors: active')

/** The color of the system that a token becomes in a high contrast theme, by variable. */
const forcedColors = new Map(
  tokens
    .filter((rule) => under(rule, 'forced-colors: active'))
    .flatMap((rule) => rule.declarations)
    .map(([name, value]) => [`var(${name})`, value.replace(' !important', '')]),
)

test('every file is in the list, once, and the wishes of the reader come last', () => {
  const src = join(import.meta.dirname, '../src')
  const written = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.css') && file !== 'components.css')
    // Forward slashes, as in `components.css`: on Windows, the folder comes with a `\`.
    .map((file) => `./${file.replaceAll('\\', '/')}`)
  expect(componentFiles().toSorted()).toEqual(written.toSorted())
  expect(componentFiles().slice(-4)).toEqual([
    './touch.css',
    './phone.css',
    './motion.css',
    './contrast.css',
  ])
})

// In the file of its component, it would lose against any rule of the same weight that comes after.
test('what a finger, a phone and the wishes of the reader change is in those last files', () => {
  const asked = componentFiles()
    .slice(0, -4)
    .flatMap((file) =>
      readRules(readFileSync(join(import.meta.dirname, '../src', file), 'utf8'))
        .flatMap(({ conditions }) => conditions)
        .filter((it) => it.startsWith('@media') && it !== '@media (hover: hover)')
        .map((it) => `${file}: ${it}`),
    )
  expect(asked).toEqual([])
})

// Under a finger, `:hover` stays on what was touched, until something else is.
test('what a mouse changes on its way is only for a mouse', () => {
  const hovered = rules.filter(({ selector }) => selector.includes(':hover'))
  expect(hovered).not.toEqual([])
  const always = hovered.filter((rule) => !under(rule, 'hover: hover'))
  expect(always.map(({ selector }) => selector)).toEqual([])
})

// They weigh the same: only the order says which outline is drawn.
test('the colors of a state come after the component they are on', () => {
  for (const component of ['.ih-tag', '.ih-notice']) {
    expect(placeOf(component)).toBeGreaterThan(-1)
    expect(placeOf('.ih-fill-ok')).toBeGreaterThan(placeOf(component))
  }
})

test('the rules of a style sheet are read with their conditions', () => {
  const sheet = '@import "a";.x,.y{a:b;c: d:e}/* } */@media (width<9px){@container (x){.z{a : b}}}'
  expect(readRules(sheet)).toEqual([
    {
      conditions: [],
      selector: '.x,.y',
      declarations: [
        ['a', 'b'],
        ['c', 'd:e'],
      ],
    },
    {
      conditions: ['@media (width<9px)', '@container (x)'],
      selector: '.z',
      declarations: [['a', 'b']],
    },
  ])
})

// There, the system paints a band behind each text, in the color of the page: a text written on
// Highlight is lost, and one on a white pill is ugly. Its element refuses the band, or drops the
// background.
test('in a high contrast theme, no text sits on a background of its own by accident', () => {
  const full = rules
    .filter((rule) => !isAdapted(rule) && valueOf(rule, 'color'))
    .filter((rule) => {
      // The system replaces a color of ours by the one of the page, and keeps its own ones.
      const system = forcedColors.get(valueOf(rule, 'background') ?? '') ?? 'Canvas'
      return system !== 'Canvas'
    })
    .flatMap((rule) => classesOf(rule)[0] ?? [])
    .filter((name) => name !== '.ih-root')
  expect(full).toContain('.ih-btn--primary')
  expect(full).toContain('.ih-counter')

  const handled = new Set(
    rules
      .filter(isAdapted)
      .filter(
        (rule) =>
          valueOf(rule, 'forced-color-adjust') === 'none' || valueOf(rule, 'background') === 'none',
      )
      .flatMap(classesOf),
  )
  expect(full.filter((name) => !handled.has(name))).toEqual([])
})

// What is on is painted in Highlight there, and a ring of the usual color is lost on it.
test('in a high contrast theme, the focus is seen on what is on', () => {
  const forced = rules.filter((rule) => under(rule, 'forced-colors: active'))
  const setting = (property: string, value: string) =>
    forced.filter((rule) => valueOf(rule, property) === value).flatMap(classesOf)

  // Highlight is how the first two show the focus, and the ring of a day is outside of it.
  const without = new Set(['.ih-option', '.ih-date__part', '.ih-day'])
  const on = setting('background', 'Highlight').filter((name) => !without.has(name))
  const seen = new Set(setting('outline-color', 'HighlightText'))
  expect(on).toContain('.ih-wtab--on')
  expect(on.filter((name) => !seen.has(name))).toEqual([])
})

// Without a gray text or a pale background, its line says it.
test('a control that is off looks so, with more contrast and in a high contrast theme too', () => {
  const adapted = ['prefers-contrast: more', 'forced-colors: active'].map((query) =>
    rules.filter((rule) => under(rule, query)),
  )
  for (const looks of [rules.filter((rule) => !isAdapted(rule)), ...adapted]) {
    const off = looks.filter(({ selector }) => selector.includes('disabled')).flatMap(classesOf)
    expect(off).toEqual(expect.arrayContaining(['.ih-btn', '.ih-check', '.ih-input', '.ih-option']))
  }
})

// The window without its scrollbar, which `100vw` counts, and 12px on each side: React Aria keeps them.
test('a list is never wider than the window', () => {
  const lists = ['.ih-pop:has(.ih-options)', '.ih-pop--field', '.ih-pop--combo']
  const [any, ...ofFields] = lists.map((selector) => rules[placeOf(selector)]!)
  expect(valueOf(any!, 'max-width')).toBe('calc(100% - 24px)')
  for (const list of ofFields) expect(valueOf(list, 'min-width')).toEndWith(', 100% - 24px)')
})

// Only the tokens know the themes: without data-theme, an app follows the one of the computer.
test('no component asks which theme is on', () => {
  expect(css).not.toContain('data-theme')
})

test('nothing is forced on an app, except to stop what moves', () => {
  const forced = rules.filter((rule) =>
    rule.declarations.some(([, value]) => value.includes('!important')),
  )
  expect(forced).not.toEqual([])
  expect(forced.filter((rule) => !under(rule, 'prefers-reduced-motion: reduce'))).toEqual([])
})

/** 15px in `400 15px/1.45 var(--ih-font-sans)`, and in `min(56px, 22cqi)`, 56px: the largest. */
const pixelsIn = (value?: string) => value?.match(/\d+px/)?.[0]

// The styles write them in full: this is what keeps them in step with the tokens.
test('the texts have the sizes of the tokens, and no other', () => {
  const wanted = design.type.groups.flatMap((group) => group.styles.map((style) => style.fontSize))
  const written = rules.flatMap((rule) => {
    const size = valueOf(rule, 'font-size')
    // A code in a sentence, or in a title, follows the size of the words around it.
    if (size?.endsWith('em')) return []
    return pixelsIn(size) ?? size ?? pixelsIn(valueOf(rule, 'font')) ?? []
  })
  expect([...new Set(written)].toSorted()).toEqual(wanted.toSorted())
})

/** What a theme decides, and the ways to write it. */
const THEMED: [property: RegExp, value: RegExp][] = [
  [/-radius$/, /^(0|inherit)$|var\(--ih-radius-/],
  // A line around a box is a shadow too.
  [/^box-shadow$/, /^none$|^(inset )?0 0 0 \dpx |^var\(--ih-shadow-/],
  [/^font(-family)?$/, /^inherit$|var\(--ih-font-/],
]

// Written in full, a corner stays round in a theme where every other one is square.
test('the corners, the shadows and the fonts follow the theme', () => {
  const own = rules.flatMap(({ selector, declarations }) =>
    declarations
      .filter(([name, value]) => THEMED.some(([it, way]) => it.test(name) && !way.test(value)))
      .map(([name, value]) => `${selector} ${name}: ${value}`),
  )
  expect(own).toEqual([])
})

test('every variable in use exists', () => {
  // A component gives them on its element: they depend on its props.
  const given = ['--ih-filled', '--ih-columns', '--ih-letters', '--ih-round', '--ih-x', '--ih-y']
  const defined = new Set([
    ...given,
    ...[...tokens, ...rules].flatMap((rule) => rule.declarations.map(([name]) => name)),
  ])
  const used = [...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]!)
  // React Aria gives this one, on what a field opens.
  expect(used.filter((name) => !defined.has(name) && name !== '--trigger-width')).toEqual([])
})

// The classes are also written by hand, without React: nothing counts the letters there.
test('a number has its size even where nobody gives its length', () => {
  const uses = [...css.matchAll(/var\(--ih-letters[^)]*\)/g)].map(([use]) => use)
  expect(uses.length).toBeGreaterThan(1)
  expect(uses.filter((use) => use !== 'var(--ih-letters, 1)')).toEqual([])
})

test('a variable of a component starts with --ih-, like the tokens', () => {
  const set = rules.flatMap((rule) => rule.declarations.map(([name]) => name))
  expect(set.filter((name) => name.startsWith('--') && !name.startsWith('--ih-'))).toEqual([])
})

// The gallery cannot show it: there, everything is inside the `ih-root` of the page.
test('an ih-root counts its own padding in its width: a list that opens is one', () => {
  const sized = rules.filter((rule) => valueOf(rule, 'box-sizing') === 'border-box')
  expect(sized.flatMap((rule) => rule.selector.split(','))).toContain('.ih-root')
})

// To show what has the focus whole, the browser moves all that its box holds, and leaves it there.
test('the focus moves nothing in a box: what takes it ends where the box does', () => {
  const day = rules.find(({ selector }) => selector === '.ih-horizon__arc button')!
  expect(valueOf(day, 'top')).toBe('var(--ih-y)')
  expect(valueOf(day, 'max-height')).toBe('calc(100% - var(--ih-y, 0%) + 22px)')
  // Its lines go past it by 1px, and the links with them.
  expect(valueOf(rules[placeOf('.ih-stats')]!, 'overflow')).toBe('clip')
})

// `w-64`, which an app writes for a computer, weighs more than any width of ours.
test('on a phone, the button of a CommandPalette is an icon, whatever its width elsewhere', () => {
  const phone = rules.find(
    (rule) => under(rule, 'max-width: 760px') && rule.selector === '.ih-palette-button',
  )!
  expect(valueOf(phone, 'max-width')).toBe(valueOf(phone, 'width')!)
})

// As wide as it wishes, a long status or a long button leaves one letter per line to what is beside it.
test('what is on the right of a name takes half of the row at most, or goes below', () => {
  const columns = rules
    .map((rule) => valueOf(rule, 'grid-template-columns') ?? '')
    .filter((value) => value.includes('minmax(0, 1fr)'))
  expect(columns).toContain('minmax(0, 1fr) fit-content(50%) 16px')
  expect(columns.filter((value) => /auto|(min|max)-content/.test(value))).toEqual([])

  const rows = ['.ih-actionbar', '.ih-box__head', '.ih-notice', '.ih-page__head', '.ih-savebar']
  for (const row of [...rows, '.ih-set', '.ih-toast'])
    expect(valueOf(rules[placeOf(row)]!, 'flex-wrap')).toBe('wrap')
})

/** What is on, or the current one, among several. */
const isOn = ({ selector }: CssRule) => /aria-(current|(pressed|selected)="true")/.test(selector)

// All the lines are as strong there: a color alone does not say which one is on.
test('in a high contrast theme, what is on differs from the rest by more than its color', () => {
  // The ray of the first is thicker, with its value above it. The second is an `.ih-seg` too.
  const without = new Set(['.ih-horizon__arc', '.ih-seg--filter'])
  const on = rules.filter((rule) => !isAdapted(rule) && isOn(rule)).flatMap(classesOf)
  const forced = rules.filter((rule) => under(rule, 'forced-colors: active'))
  const seen = new Set(forced.filter(isOn).flatMap(classesOf))
  expect(on).toContain('.ih-toc__item')
  expect(on.filter((name) => !seen.has(name) && !without.has(name))).toEqual([])
})

test('on a phone, the controls are taller', () => {
  const touch = rules.filter((rule) => under(rule, 'pointer: coarse'))
  const root = touch.find((rule) => rule.selector === '.ih-root')
  expect(root && valueOf(root, '--ih-control-height')).toBe('var(--ih-control-height-touch)')
})

// Safari zooms in on a smaller one as soon as it gets the focus, and stays there.
test('under a finger, what is typed is 16px in every field', () => {
  const touch = rules.filter((rule) => under(rule, 'pointer: coarse'))
  const large = touch.filter((rule) => valueOf(rule, 'font-size') === '16px')
  expect(large.map(({ selector }) => selector)).toEqual([
    '.ih-input :is(input, select), :is(.ih-input--button, .ih-input--combo)',
  ])
  // No other rule gives its size to a field, unless it is as large.
  const sized = rules.filter(
    (rule) =>
      !large.includes(rule) && classesOf(rule)[0] === '.ih-input' && valueOf(rule, 'font-size'),
  )
  expect(sized.map((rule) => pixelsIn(valueOf(rule, 'font-size')))).toEqual([])
})

/** What goes up to the edges of the window, and the sides that it touches. */
const EDGES = {
  '.ih-page': ['right', 'bottom', 'left'],
  '.ih-page--wide': ['bottom'],
  '.ih-appbar': ['top'],
  '.ih-appbar__top': ['right', 'left'],
  '.ih-screenbar': ['top', 'right', 'left'],
  '.ih-actionbar': ['right', 'bottom', 'left'],
  '.ih-footer': ['right', 'bottom', 'left'],
}
/** The four sides of a `padding`, or of the part of it that a rule sets. */
const sidesOf = (name: string, value: string): [side: string, value: string][] => {
  // Between the parts, not inside a `calc()`.
  const parts = value.match(/(?:[^\s(]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))+/g)!
  const [a, b = a, c = a, d = b] = parts as [string, ...string[]]
  const inline = name === 'padding-inline'
  if (name === 'padding')
    return Object.entries({ top: a, right: b, bottom: c, left: d }) as [string, string][]
  if (inline) return Object.entries({ left: a, right: b }) as [string, string][]
  return [[name.replace('padding-', ''), value]]
}

// The notch, the round corners and the home bar of a phone, once the app draws under them.
test('what goes up to the edges of a phone keeps what it holds away from them', () => {
  for (const [name, sides] of Object.entries(EDGES)) {
    const last = new RegExp(`\\${name}(?![\\w-])[^ ]*$`)
    const paddings = rules
      .filter(({ selector }) => selector.split(/,\s*(?![^(]*\))/).some((it) => last.test(it)))
      .flatMap((rule) => rule.declarations)
      .filter(([property]) => /^padding(-(inline|top|right|bottom|left))?$/.test(property))
      .flatMap(([property, value]) => sidesOf(property, value))
      .filter(([side]) => sides.includes(side))
    // Each side is there, and no rule for a phone forgets it.
    expect([name, ...new Set(paddings.map(([side]) => side))].toSorted()).toEqual(
      [name, ...sides].toSorted(),
    )
    for (const [side, value] of paddings) expect(value).toContain(`env(safe-area-inset-${side})`)
  }
  const above = { '.ih-savebar': 'bottom', '.ih-toast': 'bottom', '.ih-skip': 'top' }
  for (const [name, side] of Object.entries(above))
    expect(valueOf(rules[placeOf(name)]!, side)).toContain(`env(safe-area-inset-${side})`)
})

test('on a phone, a Drawer takes the whole width, unless it is a part of the page', () => {
  const phone = rules.filter((rule) => under(rule, 'max-width: 600px'))
  expect(phone.map(({ selector }) => selector)).toEqual(['.ih-drawer:not(.ih-drawer--inline)'])
  expect(phone[0]!.declarations).toEqual([
    ['width', '100%'],
    ['border-left', '0'],
  ])
})

// A rule of a component weighed less than the one of the focus: under a SaveBar, two buttons out of
// three were hidden once reached with Tab.
test('what gets the focus stops next to a bar that stays in sight, and so does a Toast', () => {
  const margins = rules.filter((rule) =>
    ['scroll-margin', 'scroll-margin-bottom'].some((name) => valueOf(rule, name)),
  )
  expect(margins.map(({ selector }) => selector)).toEqual([':where(.ih-root) :focus-visible'])
  const [margin] = margins.map((rule) => valueOf(rule, 'scroll-margin'))
  const toast = valueOf(rules[placeOf('.ih-toast')]!, 'bottom')
  for (const value of [margin, toast]) expect(value).toContain('var(--ih-room-bottom, 0px)')
  expect(margin).toContain('var(--ih-room-top, 0px)')

  // Without React, each bar gives its room itself.
  const bars = rules.filter((rule) => valueOf(rule, 'position') === 'sticky').flatMap(classesOf)
  const rooms = rules.filter(({ selector }) => selector.startsWith(':where(.ih-root:has('))
  const atTop = new Set(['.ih-screenbar', '.ih-appbar--sticky'])
  // The parts of a page to read, and the names of a table, hide nothing of the page.
  for (const bar of bars.filter((name) => !/^\.ih-(toc$|table)/.test(name))) {
    const room = rooms.find(({ selector }) => selector.includes(bar))
    const given = room?.declarations.map(([name]) => name)
    expect([bar, ...(given ?? [])]).toContain(`--ih-room-${atTop.has(bar) ? 'top' : 'bottom'}`)
  }
})
