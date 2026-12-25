import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { componentsCss, readRules } from '../packages/ui-styles/scripts/components'

const COMPONENTS = join(import.meta.dirname, '../packages/ui-react/src/components')

const NAMES =
  'white|black|gr[ae]y|silver|red|crimson|tomato|orange|gold|yellow|green|lime|teal|cyan|blue|navy|purple|violet|magenta|pink|brown|beige|ivory'
/** A color written in full: its value, or its name. */
const COLOR = new RegExp(
  String.raw`#[\da-f]{3,8}\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(|(?<![\w-])(?:${NAMES})(?![\w-])`,
  'i',
)

test('a color written in full is found, and a token is not', () => {
  for (const value of ['#fff', '1px solid #ABCDEF', 'rgb(0 0 0 / 0.4)', 'oklab(0 0 0)', 'White'])
    expect(value).toMatch(COLOR)
  for (const value of ['var(--ih-ok-ground)', 'currentColor', 'Canvas', 'shape-dot', 'shared'])
    expect(value).not.toMatch(COLOR)
})

test('the styles write no color in full, except shadows and what is behind a dialog', () => {
  const written = readRules(componentsCss()).flatMap((rule) =>
    rule.declarations
      .filter(([, value]) => COLOR.test(value))
      .map(([property]) => `${rule.selector} ${property}`),
  )
  expect(written.toSorted()).toEqual([
    '.ih-dialog::backdrop background',
    '.ih-drawer box-shadow',
    ':root --ih-shadow',
  ])
})

test('the components write none', () => {
  const written = readdirSync(COMPONENTS).flatMap((file) => {
    const code = readFileSync(join(COMPONENTS, file), 'utf8').replace(/\/\*[^]*?\*\/|\/\/.*/g, '')
    const strings = code.match(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g) ?? []
    return strings.filter((text) => COLOR.test(text)).map((text) => `${file}: ${text}`)
  })
  expect(written).toEqual([])
})
