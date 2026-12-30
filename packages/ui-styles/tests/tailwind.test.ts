import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { compile } from 'tailwindcss'

import { componentsCss, type CssRule, readRules } from '../scripts/components.ts'
import { ownName, ownValue, tailwind, THEME, themeFile, tokensCss } from '../scripts/themes.ts'
import tokens from '../tokens.json'

/** What Tailwind writes for these classes, with the style sheets of an app. */
async function rulesOf(classes: string[], css = tailwind()): Promise<CssRule[]> {
  const { build } = await compile(`${css} @tailwind utilities;`)
  return readRules(build(classes))
}

type Variables = Map<string, string>

const variablesIn = (rules: CssRule[], selector: string): Variables =>
  new Map(rules.filter((rule) => rule.selector === selector).flatMap((rule) => rule.declarations))

/** What the components read on the page, once Tailwind built these style sheets. */
async function themeOf(css: string): Promise<Variables> {
  const rules = await rulesOf([], css)
  return new Map([
    ...variablesIn(rules, ':root:root, [data-theme]'),
    ...variablesIn(rules, ':root:root'),
  ])
}

const variables = THEME.flatMap((group) => group.variables)

test('the tokens are classes of Tailwind', async () => {
  const written = await rulesOf(['bg-block', 'text-muted', 'rounded-control', 'font-mono'])
  const values = new Map(
    written.flatMap(({ selector, declarations }) =>
      declarations.map(([, value]) => [selector, value] as const),
    ),
  )
  expect(values.get('.bg-block')).toBe('var(--color-block)')
  expect(values.get('.text-muted')).toBe('var(--color-muted)')
  expect(values.get('.rounded-control')).toBe('var(--radius-control)')
  expect(values.get('.font-mono')).toBe('var(--font-mono)')
})

// An accent and the wishes of the reader only write the variables of the components.
test('the classes of the colors follow the variables of the components', async () => {
  const page = await themeOf(tailwind())
  for (const { name } of variables.filter((one) => one.name.startsWith('--color-')))
    expect(page.get(name)).toBe(`var(${ownName(name)})`)
})

test('without a theme of its own, an app has the same values with Tailwind and without', async () => {
  const plain = readRules(tokensCss())
  const without = new Map([
    ...variablesIn(plain, ':where(:root, [data-theme])'),
    ...variablesIn(plain, ':where(:root)'),
  ])
  for (const page of await Promise.all([tailwind(), `${tailwind()} ${themeFile()}`].map(themeOf))) {
    for (const { name } of variables.filter((one) => one.value !== 'initial'))
      expect([name, page.get(ownName(name))]).toEqual([name, without.get(ownName(name))])
    // A filter made of nothing, which the browser takes for none.
    expect(page.get('--ih-blur-above')).toBe('blur(var(--ih-none))')
    expect(without.get('--ih-blur-above')).toBe('none')
    expect(page.get('--ih-drop-shadow-chart')).toBe('drop-shadow(var(--ih-none))')
    expect(without.get('--ih-drop-shadow-chart')).toBe('none')
  }
  expect(`${tokensCss()} ${componentsCss()}`).not.toContain('--ih-none')
})

// Each value is another one, so that none can be right by chance.
const other = (name: string, i: number) => {
  if (name.startsWith('--color-')) return `light-dark(rgb(${i} 0 0), rgb(0 ${i} 0 / 0.5))`
  if (/^--(text-)?shadow-/.test(name)) return `0 ${i}px light-dark(red, blue)`
  if (name.startsWith('--background-image-')) return 'linear-gradient(light-dark(red, blue), blue)'
  return name.startsWith('--font-') ? `"Font ${i}", serif` : `${i}px`
}

test('one file changes everything a theme can change, wherever it is imported', async () => {
  const lines = variables.map(({ name }, i) => [name, other(name, i)] as const)
  const theme = `@theme { ${lines.map(([name, value]) => `${name}: ${value};`).join(' ')} }`
  for (const page of await Promise.all(
    [`${tailwind()} ${theme}`, `${theme} ${tailwind()}`].map(themeOf),
  )) {
    for (const [name, value] of lines) expect(page.get(ownName(name))).toBe(ownValue(name, value))
  }
})

test('a theme of the package reaches the components', async () => {
  const file = join(import.meta.dirname, '../themes/blade-runner.css')
  const page = await themeOf(`${tailwind()} ${readFileSync(file, 'utf8')}`)
  expect(page.get('--ih-ground')).toBe('light-dark(#dcdcee, #070814)')
  expect(page.get('--ih-radius-block')).toBe('14px')
  expect(page.get('--ih-blur-above')).toBe('blur(16px)')
  expect(page.get('--ih-background-image-page')).toContain('radial-gradient(')
  expect(page.get('--ih-shadow-action')).toContain('light-dark(')
  expect(page.get('--ih-text-shadow-title')).toContain('light-dark(')
})

test('a line that a theme leaves out keeps its value', async () => {
  const page = await themeOf(`${tailwind()} @theme { --color-ground: #123456; }`)
  expect(page.get('--ih-ground')).toBe('#123456')
  expect(page.get('--ih-block')).toBe('light-dark(#F8FAF9, #191C1F)')
})

// The usual way to take the palette of Tailwind out. It takes ours out too.
test('an app that clears the colors of Tailwind keeps the ones of the components', async () => {
  const page = await themeOf(`${tailwind()} @theme { --color-*: initial; --radius-*: initial; }`)
  expect(page.get('--ih-block')).toBe('light-dark(#F8FAF9, #191C1F)')
  expect(page.get('--ih-radius-block')).toBe('16px')
})

test('a theme file is Tailwind and nothing else, and each name is there once', () => {
  const names = [...themeFile().matchAll(/^ {2}(--[\w-]+):/gm)].map(([, name]) => name)
  expect(names).toEqual(variables.map(({ name }) => name))
  expect(new Set(names).size).toBe(names.length)
  // Each color of the tokens is in a group.
  const colors = names.filter((name) => name!.startsWith('--color-'))
  expect(colors.toSorted()).toEqual(
    tokens.color.tokens.map(({ name }) => `--color-${name}`).toSorted(),
  )
  expect(
    names.filter(
      (name) =>
        !/^--(color|radius|(text-|drop-)?shadow|blur|opacity|font|background-image)-/.test(name!),
    ),
  ).toEqual([])
  expect(readRules(themeFile()).map(({ selector }) => selector)).toEqual(['@theme'])
})

// A name that no style reads would be a promise that nothing keeps.
test('every variable of a theme changes something', () => {
  const css = componentsCss()
  // The logo is drawn by its component, in ui-react.
  const unused = variables.filter(
    ({ name }) => !name.startsWith('--color-logo') && !css.includes(`var(${ownName(name)})`),
  )
  expect(unused.map(({ name }) => name)).toEqual([])
})

// An app without data-theme got our dark colors, and never its own `dark:` classes.
test('`dark:` goes with our dark colors: the ones that were chosen, or the ones of the computer', async () => {
  const [chosen, followed] = (await rulesOf(['dark:hidden'])).filter(({ selector }) =>
    selector.includes('hidden'),
  )
  expect(chosen?.conditions).toEqual([])
  expect(chosen?.selector).toContain('[data-theme="dark"]')

  // Without data-theme, tokens.css leaves the choice to the computer.
  const scheme = readRules(tokensCss()).find(({ selector }) => selector === ':root')
  expect(scheme?.declarations).toEqual([['color-scheme', 'light dark']])
  expect(followed?.conditions).toEqual(['@media not (prefers-color-scheme: light)'])
  expect(followed?.selector).toContain(':root:not([data-theme])')
})
