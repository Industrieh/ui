/**
 * Keeps the pages of the components in step with the components.
 *
 * `docs-reviews.json` holds a fingerprint of each component, taken when its page was last read
 * again. When the code or the style of a component changes, its fingerprint no longer matches:
 * `tests/site.test.ts` fails until someone reads the page and says so.
 *
 *     bun run docs:review                lists the pages to read again
 *     bun run docs:review button toast   says these ones were, and are right
 *
 * What a review is: `docs/component-docs.md`.
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { readApi } from './api'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const COMPONENTS = 'packages/ui-react/src/components'
const CSS = 'packages/ui-styles/src/components.css'
const REVIEWS = join(root, 'apps/web/docs-reviews.json')

/** Classes that any component can carry: a change there says nothing about one of them. */
const SHARED = new Set(['ih-root', 'ih-hidden', 'ih-ok', 'ih-warn', 'ih-danger', 'ih-muted'])

export interface Fingerprint {
  code: string
  style: string
}

export interface Pending {
  /** The file of the component, without `.tsx`. */
  file: string
  /** Its page on the site, unless it has none yet. */
  page?: string
  why: 'new' | 'code' | 'style' | 'code and style' | 'removed'
}

export interface Rule {
  /** The selector, after the `@media` or `@container` around it. */
  selector: string
  text: string
}

const hash = (text: string) =>
  // Not the spaces: the formatter moves them.
  createHash('sha256').update(text.replace(/\s+/g, '')).digest('hex').slice(0, 12)

/** The rules of a style sheet, each with the conditions around it. */
export function readRules(css: string): Rule[] {
  const rules: Rule[] = []
  const around: string[] = []
  let from = 0
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '')
  for (let i = 0; i < code.length; i++) {
    const char = code[i]
    if (char === '{') {
      around.push(code.slice(from, i).trim())
      from = i + 1
    } else if (char === '}') {
      const body = code.slice(from, i).trim()
      const selector = around.at(-1) ?? ''
      if (body && !/^@(media|container|layer|supports)/.test(selector)) {
        rules.push({ selector, text: `${around.join('{')}{${body}` })
      }
      around.pop()
      from = i + 1
    } else if (char === ';' && around.length === 0) from = i + 1
  }
  return rules
}

/** `ih-btn` in `ih-btn--small` and `ih-btn__icon`: what a component calls its own. */
export const blocks = (text: string): Set<string> =>
  new Set([...text.matchAll(/\bih-[a-z]+(?:-[a-z]+)*/g)].map((m) => m[0]))

/** The fingerprint of every component that the packages export, by file. */
export function fingerprints(): Record<string, Fingerprint> {
  const rules = readRules(readFileSync(join(root, CSS), 'utf8')).map((rule) => ({
    ...rule,
    blocks: blocks(rule.selector),
  }))
  const files = new Set(readApi().map((c) => c.file))
  const helpers = new Set(
    readdirSync(join(root, COMPONENTS))
      .map((name) => name.replace(/\.tsx?$/, ''))
      .filter((name) => !files.has(name)),
  )
  const read = (file: string) => readFileSync(join(root, COMPONENTS, `${file}.tsx`), 'utf8')

  /** A file, with the ones it uses that are not exported: they have no page of their own. */
  const whole = (file: string, seen = new Set<string>()): string => {
    seen.add(file)
    const code = read(file)
    const used = [...code.matchAll(/from '\.\/([\w-]+)'/g)].map((m) => m[1]!)
    return [
      code,
      ...used.filter((f) => helpers.has(f) && !seen.has(f)).map((f) => whole(f, seen)),
    ].join('\n')
  }

  return Object.fromEntries(
    [...files].toSorted().map((file) => {
      const code = whole(file)
      const own = [...blocks(code)].filter((block) => !SHARED.has(block))
      const style = rules.filter((rule) => own.some((block) => rule.blocks.has(block)))
      return [file, { code: hash(code), style: hash(style.map((r) => r.text).join('\n')) }]
    }),
  )
}

export const readReviews = (): Record<string, Fingerprint> =>
  existsSync(REVIEWS) ? JSON.parse(readFileSync(REVIEWS, 'utf8')) : {}

/** What changed since the last review. */
export function compare(
  now: Record<string, Fingerprint>,
  reviewed: Record<string, Fingerprint>,
): Omit<Pending, 'page'>[] {
  const changed = Object.entries(now).flatMap(([file, print]): Omit<Pending, 'page'>[] => {
    const before = reviewed[file]
    if (!before) return [{ file, why: 'new' }]
    const code = before.code !== print.code
    const style = before.style !== print.style
    if (code && style) return [{ file, why: 'code and style' }]
    return code ? [{ file, why: 'code' }] : style ? [{ file, why: 'style' }] : []
  })
  const removed = Object.keys(reviewed)
    .filter((file) => !(file in now))
    .map((file) => ({ file, why: 'removed' as const }))
  return [...changed, ...removed]
}

/** The page of each component file, as `catalog.ts` lists them: only Vite can load it. */
function pages(): Record<string, string> {
  const catalog = readFileSync(join(root, 'apps/web/src/catalog.ts'), 'utf8')
  return Object.fromEntries(
    [...catalog.matchAll(/\bid: '([^']+)',[^{}]*?\bfiles: \[([^\]]*)\]/g)].flatMap(([, id, list]) =>
      [...list!.matchAll(/'([^']+)'/g)].map((m) => [m[1]!, id!]),
    ),
  )
}

/** The pages to read again. */
export function pending(): Pending[] {
  const page = pages()
  return compare(fingerprints(), readReviews()).map((p) => ({ ...p, page: page[p.file] }))
}

/** One line per page to read again. */
export const describe = (list: Pending[]): string =>
  list
    .map(({ file, page, why }) => {
      const where = page ? `page "${page}"` : why === 'removed' ? 'to take off' : 'no page yet'
      return `  ${file}: ${why}${why === 'new' || why === 'removed' ? '' : ' changed'}, ${where}`
    })
    .join('\n')

function run(names: string[]) {
  const list = pending()
  if (names.length === 0) {
    if (list.length === 0) return console.log('Every page is up to date with its component.')
    console.log(`Pages to read again:\n${describe(list)}\n`)
    console.log('Follow docs/component-docs.md, then: bun run docs:review <names>')
    process.exitCode = 1
    return
  }

  const unknown = names.filter((name) => !list.some((p) => p.file === name))
  if (unknown.length > 0) {
    console.error(`Nothing to review for: ${unknown.join(', ')}. Pending:\n${describe(list)}`)
    process.exitCode = 1
    return
  }
  const homeless = list.filter((p) => names.includes(p.file) && !p.page && p.why !== 'removed')
  if (homeless.length > 0) {
    console.error(`No page in catalog.ts for: ${homeless.map((p) => p.file).join(', ')}`)
    process.exitCode = 1
    return
  }

  const now = fingerprints()
  const reviews = readReviews()
  for (const name of names) {
    const print = now[name]
    if (print) reviews[name] = print
    else delete reviews[name]
  }
  const sorted = Object.fromEntries(
    Object.entries(reviews).toSorted(([a], [b]) => a.localeCompare(b)),
  )
  writeFileSync(REVIEWS, `${JSON.stringify(sorted, null, 2)}\n`)
  console.log(`Reviewed: ${names.join(', ')}. Commit apps/web/docs-reviews.json with the change.`)
}

if (import.meta.main) run(process.argv.slice(2))
