import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readApi } from '../apps/web/scripts/api'
import { docs } from '../apps/web/src/docs'

const web = join(import.meta.dir, '../apps/web/src')
const api = readApi()

/** The entries of `catalog.ts`, which only Vite can load. */
const catalog = [
  ...readFileSync(join(web, 'catalog.ts'), 'utf8').matchAll(
    /\bid: '([^']+)',[^{}]*?\bfiles: \[([^\]]*)\]/g,
  ),
].map(([, id, files]) => ({ id: id!, files: [...files!.matchAll(/'([^']+)'/g)].map((m) => m[1]!) }))

const ids = catalog.map((e) => e.id)

/** The props of a component, by name. */
const props = (name: string) =>
  Object.fromEntries(api.find((c) => c.name === name)!.props.map((p) => [p.name, p]))

test('every prop of every component has a description', () => {
  expect(api.length).toBeGreaterThan(40)
  const missing = api.flatMap((c) => [
    ...(c.description ? [] : [c.name]),
    ...c.props.filter((p) => !p.description).map((p) => `${c.name}.${p.name}`),
    ...c.shapes.flatMap((s) =>
      s.props.filter((p) => !p.description).map((p) => `${c.name}, ${s.name}.${p.name}`),
    ),
  ])
  expect(missing).toEqual([])
})

test('every component is on one page of the site', () => {
  const files = catalog.flatMap((e) => e.files).toSorted()
  expect(files).toEqual([...new Set(api.map((c) => c.file))].toSorted())
})

test('every page says something, and its links lead to a page', () => {
  expect(Object.keys(docs).toSorted()).toEqual(ids.toSorted())
  const links = Object.values(docs).flatMap((d) => [
    ...d.related,
    ...(d.instead ?? []).map(([, id]) => id),
  ])
  expect(links.filter((id) => !ids.includes(id))).toEqual([])
})

test('every example is shown', () => {
  const shown = Object.entries(docs).flatMap(([id, d]) => [
    `${id}.tsx`,
    ...(d.examples ?? []).map((e) => `${id}.${e.file}.tsx`),
  ])
  expect(shown.toSorted()).toEqual(readdirSync(join(web, 'examples')).toSorted())
})

test('defaults, unions and shared props are read', () => {
  expect(props('Button').variant).toMatchObject({ default: "'secondary'", required: false })
  expect(props('Button').href).toMatchObject({ type: 'string', required: false })
  // `Exclude<Tone, 'muted'>`
  expect(props('Notice').tone?.type).toBe("'ok' | 'warn' | 'danger' | 'info'")
  // From `SelectProps`, except what Combobox changes.
  expect(props('Combobox').options?.type).toBe('(string | Option)[]')
  expect(props('Combobox').onChange?.type).toBe('(value: string | null) => void')
})
