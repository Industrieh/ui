import { expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { readComponent } from '../apps/web/scripts/api'
import { readSource } from '../apps/web/scripts/api/syntax'
import { readTypes } from '../apps/web/scripts/api/types'

/* The tables of props of the site: what a component writes in its types is read, or refused. */

/** What the table says of a prop of this type. */
function shown(type: string): string | undefined {
  const folder = mkdtempSync(join(tmpdir(), 'api-'))
  const file = join(folder, 'thing.ts')
  writeFileSync(file, `export function Thing({ prop }: { prop: ${type} }) {}`)
  const source = readSource(file)
  rmSync(folder, { recursive: true })
  return readComponent(source.statements[0]!, source, readTypes([source]))?.props[0]?.type
}

test.each([
  ["'a' | 'b'", "'a' | 'b'"],
  ["Exclude<'a' | 'b', 'b'>", "'a'"],
  ['(string | null)[]', '(string | null)[]'],
  ['React.ReactNode', 'ReactNode'],
  ['(on: boolean) => void', '(on: boolean) => void'],
  ["{ text: string }['text']", 'string'],
  ['{ text: string }', 'object'],
])('%s is shown', (type, text) => {
  expect(shown(type)).toBe(text)
})

test.each([
  'Record<string, string>',
  "React.ComponentProps<'button'>['onClick']",
  '[number, number]',
  'keyof Thing',
])('%s stops the site, rather than a table that says something else', (type) => {
  expect(() => shown(type)).toThrow('cannot read')
})
