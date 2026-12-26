import { expect, test } from 'bun:test'

import { compile } from 'tailwindcss'

import { type CssRule, readRules } from '../scripts/components.ts'
import { tailwind, tokensCss } from '../scripts/themes.ts'

/** What Tailwind writes for these classes, with the theme it is given here. */
async function rulesOf(...classes: string[]): Promise<CssRule[]> {
  const { build } = await compile(`${tailwind()} @tailwind utilities;`)
  return readRules(build(classes))
}

test('the tokens are classes of Tailwind', async () => {
  const written = await rulesOf('bg-block', 'text-muted', 'rounded-control', 'font-mono')
  const values = written.flatMap(({ declarations }) => declarations.map(([, value]) => value))
  expect(values.toSorted()).toEqual([
    'var(--ih-block)',
    'var(--ih-font-mono)',
    'var(--ih-muted)',
    'var(--ih-radius-control)',
  ])
})

// An app without data-theme got our dark colors, and never its own `dark:` classes.
test('`dark:` goes with our dark colors: the ones that were chosen, or the ones of the computer', async () => {
  const [chosen, followed] = await rulesOf('dark:hidden')
  expect(chosen?.conditions).toEqual([])
  expect(chosen?.selector).toContain('[data-theme="dark"]')

  // Where tokens.css turns light with the computer, it stays dark with any other answer.
  const light = readRules(tokensCss()).find(({ selector }) => selector.includes(':not('))
  expect(light?.conditions).toEqual(['@media (prefers-color-scheme: light)'])
  expect(followed?.conditions).toEqual(['@media not (prefers-color-scheme: light)'])
  expect(followed?.selector).toContain(light!.selector)
})
