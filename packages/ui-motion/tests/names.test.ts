import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test } from 'vitest'

const ROOT = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const all = (folder: string) =>
  readdirSync(join(ROOT, folder))
    .filter((name) => /\.(css|tsx?)$/.test(name))
    .map((name) => read(join(folder, name)))
    .join('\n')

const styles = read('styles.css').replaceAll(/\/\*[\s\S]*?\*\//g, '')
const classesOf = (text: string) => new Set(text.match(/(?<=\.)ih-[a-z]+(?:(?:__|--?)[a-z]+)*/g))

// It knows the components by their classes only: renamed there, they would stop moving in silence.
test('every class that it names is one of a component', () => {
  const known = classesOf(all('../ui-styles/src/components'))
  const named = classesOf(`${styles}\n${all('src')}`)
  expect(named.size).toBeGreaterThan(10)
  expect([...named].filter((name) => !known.has(name))).toEqual([])
})

// Without `UiMotion`, or for a reader who asked for less motion, the file changes nothing.
test('every rule of the style waits for UiMotion', () => {
  const inside = styles.slice(styles.indexOf('no-preference) {'))
  const rules = inside.match(/[^{};]+(?=\{)/g)?.slice(1) ?? []
  const selectors = rules.map((rule) => rule.trim()).filter((rule) => !rule.startsWith('@'))
  expect(selectors.length).toBeGreaterThan(10)
  for (const selector of selectors) expect(selector).toMatch(/^:root\[data-ih-motion\]/)
})
