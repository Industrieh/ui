import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readApi } from '../apps/web/scripts/api'
import { blocksIn, compare, describe, pending } from '../apps/web/scripts/reviews'
import { CATALOG } from '../apps/web/src/catalog'
import { docs } from '../apps/web/src/docs'
import { FOUNDATIONS, START } from '../apps/web/src/site/pages'
import { href, pageOf, parse, type Route } from '../apps/web/src/site/route'
import { highlight, languageOf } from '../packages/ui-react/src/lib/highlight'

const web = join(import.meta.dirname, '../apps/web/src')
const api = readApi()
const pages = CATALOG.flatMap((group) => group.entries)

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

// TypeScript checks the rest of a page: its texts, its drawing, and the pages that it links to.
test('every component is on one page of the site', () => {
  const files = pages.flatMap((page) => page.files).toSorted()
  expect(files).toEqual([...new Set(api.map((c) => c.file))].toSorted())
  expect(new Set(pages.map((page) => page.id)).size).toBe(pages.length)
})

test('an address leads to the page it was made for', () => {
  const routes: Route[] = [
    { page: 'home' },
    { page: 'start' },
    { page: 'foundations' },
    { page: 'foundations', section: 'icons' },
    { page: 'components' },
    { page: 'components', id: 'button' },
    { page: 'components', id: 'button', section: 'props' },
    { page: 'theme' },
    { page: 'theme', shared: 'q1Yq-_8' },
  ]
  for (const route of routes) expect(parse(href(route))).toEqual(route)
  expect(href({ page: 'components', id: 'button', section: 'props' })).toBe(
    '#/components/button/props',
  )
  expect(parse('#/unknown')).toEqual({ page: 'home' })
  expect(parse('')).toEqual({ page: 'home' })
  // The page starts at its top when this changes: not from one of its sections to the next.
  expect([...new Set(routes.map(pageOf))]).toEqual([
    '#/',
    '#/start',
    '#/foundations',
    '#/components',
    '#/components/button',
    '#/theme',
  ])
})

// Its styles come later: until then, the browser paints the page in its own light or dark.
test('the page is dark or light before its styles are there', () => {
  const page = readFileSync(join(web, '../index.html'), 'utf8')
  const own = page.slice(page.indexOf('<style>'), page.indexOf('<script'))
  expect(own.replaceAll(/\s+/g, ' ')).toContain(
    "html { color-scheme: dark; } html[data-theme='light'] { color-scheme: light; }",
  )
})

// Two texts that nothing else ties to the package.
test('the page and the lines to copy read the theme where `ThemeSwitch` keeps it', () => {
  const kept = readFileSync(join(web, '../../../packages/ui-react/src/lib/theme.ts'), 'utf8')
  const [, key] = /THEME_KEY = '([\w-]+)'/.exec(kept)!
  for (const file of ['../index.html', 'pages/start.tsx'])
    expect(readFileSync(join(web, file), 'utf8')).toContain(`localStorage.getItem('${key}')`)
})

test('every part that the search finds is on its page', () => {
  const sources = { 'pages/start.tsx': START, 'pages/foundations.tsx': FOUNDATIONS }
  const missing = Object.entries(sources).flatMap(([file, parts]) => {
    const page = readFileSync(join(web, file), 'utf8')
    return Object.keys(parts).filter((id) => !page.includes(`id="${id}"`))
  })
  expect(missing).toEqual([])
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
function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  return value && typeof value === 'object' ? Object.values(value).flatMap(texts) : []
}

/** Words of HTML and of the platform: they are not props, and do not change with the components. */
const HTML = new Set(
  'type form required autoComplete ref null true false lang alt fill target download'.split(' '),
)

test('the texts only name props and values that exist', () => {
  const byPage = new Map<string, typeof api>(
    pages.map((page) => [page.id, api.filter((c) => page.files.includes(c.file))]),
  )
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

test('the blocks of a component are found in its code', () => {
  const code =
    "cx('ih-btn', 'ih-btn--small', 'ih-date__part', `ih-tag--${size}`, `ih-fill-${tone}`)"
  expect([...blocksIn(code)]).toEqual(['ih-btn', 'ih-date', 'ih-tag', 'ih-fill-'])
})

/** The code, put back together from its colored words. */
const back = (code: string, file: string) =>
  highlight(code, languageOf(file))
    .map((line) => line.map((word) => word.text).join(''))
    .join('\n')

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
