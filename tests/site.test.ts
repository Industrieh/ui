import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readApi } from '../apps/web/scripts/api'
import { blocks, compare, describe, pending, readRules } from '../apps/web/scripts/reviews'
import { docs } from '../apps/web/src/docs'
import { highlight, languageOf } from '../apps/web/src/site/highlight'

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

test('every page has its drawing on the overview', () => {
  const file = readFileSync(join(web, 'site/pictos.tsx'), 'utf8')
  const list = file.slice(file.indexOf('const PICTOS'))
  const drawn = [...list.matchAll(/^  '?([a-z-]+)'?: /gm)].map((m) => m[1]!)
  expect(drawn.toSorted()).toEqual(ids.toSorted())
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

/** Every text of a page of `docs.ts`. */
const texts = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object'
      ? Object.values(value).flatMap(texts)
      : []

/** Words of HTML and of the platform: they are not props, and do not change with the components. */
const HTML = new Set(
  'type form required autoComplete ref null true false lang alt disabled value min max step name fill'.split(
    ' ',
  ),
)

test('the texts only name props and values that exist', () => {
  const byPage = new Map(catalog.map((e) => [e.id, api.filter((c) => e.files.includes(c.file))]))
  const wrong = Object.entries(docs).flatMap(([id, doc]) => {
    // A page can name a prop of a component it links to: "its `hint`", about Field.
    const linked = [id, ...doc.related, ...(doc.instead ?? []).map(([, to]) => to)]
    const known = linked
      .flatMap((to) => byPage.get(to) ?? [])
      .flatMap((c) => [...c.props, ...c.shapes.flatMap((s) => s.props)])
    const values = new Set(
      known.flatMap((p) => [...p.type.matchAll(/'([^']+)'/g)].map((m) => m[1]!)),
    )

    return texts(doc)
      .flatMap((text) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!))
      .filter((word) => {
        // `size="small"`
        const [, prop, value] = /^([a-zA-Z]+)="(\w[\w-]*)"$/.exec(word) ?? []
        if (prop && value) {
          if (HTML.has(prop)) return false
          return !known.some((p) => p.name === prop && p.type.includes(`'${value}'`))
        }
        // `Tooltip`, `onChange`, `small`. The rest is code: `<button>`, `aria-label`, `2026-12-31`.
        if (/^[A-Z][A-Za-z]+$/.test(word)) return !api.some((c) => c.name === word)
        if (!/^[a-z][A-Za-z]*$/.test(word)) return false
        return !HTML.has(word) && !values.has(word) && !known.some((p) => p.name === word)
      })
      .map((word) => `${id}: ${word}`)
  })
  expect(wrong).toEqual([])
})

test('the page of every component was read again since it changed', () => {
  // It fails? Follow docs/component-docs.md, then `bun run docs:review <names>`.
  expect(describe(pending())).toBe('')
})

test('a change of code or style asks for a review, and so does a component added or removed', () => {
  const print = { code: 'a', style: 'a' }
  const reviewed = { same: print, code: print, style: print, gone: print }
  const now = {
    same: print,
    code: { code: 'b', style: 'a' },
    style: { code: 'a', style: 'b' },
    added: print,
  }
  expect(compare(now, reviewed)).toEqual([
    { file: 'code', why: 'code' },
    { file: 'style', why: 'style' },
    { file: 'added', why: 'new' },
    { file: 'gone', why: 'removed' },
  ])
})

test('the style of a component is found, with its conditions', () => {
  const css =
    '@layer components{.ih-btn--small,.ih-x{a:b}/* } */@media(max-width:9px){.ih-btn{c:d}}}'
  expect(readRules(css)).toEqual([
    { selector: '.ih-btn--small,.ih-x', text: '@layer components{.ih-btn--small,.ih-x{a:b' },
    { selector: '.ih-btn', text: '@layer components{@media(max-width:9px){.ih-btn{c:d' },
  ])
  expect([...blocks("cx('ih-btn', 'ih-btn--small', 'ih-date__part')")]).toEqual([
    'ih-btn',
    'ih-date',
  ])
})

/** The code, put back together from its colored words. */
const back = (code: string, file: string) =>
  highlight(code, languageOf(file))
    .map((line) => line.map((word) => word.text).join(''))
    .join('\n')

/** The color of a word in a code. */
const color = (code: string, language: Parameters<typeof highlight>[1], text: string) =>
  highlight(code, language)
    .flat()
    .find((word) => word.text === text)?.color

test('the colors of the code never change the code', () => {
  const dir = join(web, 'examples')
  const files = readdirSync(dir)
  expect(files.length).toBeGreaterThan(50)
  for (const file of files) {
    const code = readFileSync(join(dir, file), 'utf8').trim()
    expect(back(code, file)).toBe(code)
  }
  for (const [code, file] of [
    ["@import 'a.css';\n\n@import 'b.css';", 'app.css'],
    ['<html data-theme="dark">\n  <body></body>\n</html>', 'index.html'],
  ] as const)
    expect(back(code, file)).toBe(code)
})

test('each language has its colors', () => {
  const tsx = "import { Box } from 'ui'\nconst a = <Box title={b} />"
  expect(color(tsx, 'typescript', 'import')).toBe('text-code-keyword')
  expect(color(tsx, 'typescript', 'ui')).toBe('text-code-string')
  expect(color(tsx, 'typescript', 'Box')).toBe('text-code-name')
  expect(color(tsx, 'typescript', 'title')).toBe('text-code-property')
  expect(color("@import 'a';", 'css', 'import')).toBe('text-code-keyword')
  expect(color('<body class="a">', 'html', 'body')).toBe('text-code-name')
  expect(color('bun add ui', 'shell', 'bun')).toBe('text-code-keyword')
  expect(color('bun add ui', 'shell', 'add')).toBeUndefined()
})
