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
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { componentsCss, readRules } from '../../../packages/ui-styles/scripts/components'
import { CATALOG } from '../src/catalog'
import { readApi, SOURCES } from './api'

const ROOT = join(import.meta.dirname, '../../..')
const REVIEWS = join(ROOT, 'apps/web/docs-reviews.json')

/** Classes that any component can carry: a change there says nothing about one of them. */
const SHARED = new Set(['ih-root', 'ih-hidden', 'ih-ok', 'ih-warn', 'ih-danger', 'ih-muted'])

interface Fingerprint {
  code: string
  style: string
}

/** By file of `components/`, without its extension. */
type Fingerprints = Record<string, Fingerprint>

/** A page to read again. */
export interface Change {
  /** The file of the component, without its extension. */
  file: string
  why: 'new' | 'code' | 'style' | 'code and style' | 'removed'
}

const hash = (text: string) =>
  // Not the spaces: the formatter moves them.
  createHash('sha256').update(text.replace(/\s+/g, '')).digest('hex').slice(0, 12)

/**
 * `ih-btn` in `ih-btn--small` and `ih-btn__icon`: what a component calls its own. In code, a name can
 * end with a value, like the tone of a Tag: `ih-fill-` stands for every block that starts that way.
 */
export const blocksIn = (text: string): Set<string> =>
  new Set([...text.matchAll(/\bih-[a-z]+(?:-[a-z]+)*(?:-(?=\$\{))?/g)].map((m) => m[0]))

/** Whether a rule is about a component, from the blocks of both. */
const isAbout = (rule: Set<string>, component: string[]) =>
  component.some((name) =>
    name.endsWith('-') ? [...rule].some((block) => block.startsWith(name)) : rule.has(name),
  )

/** The fingerprint of every component that the packages export. */
function fingerprints(): Fingerprints {
  const api = readApi()
  const exported = new Set(api.map((component) => component.file))
  const files = new Map(
    SOURCES.map((source) => join(source, 'components')).flatMap((folder) =>
      readdirSync(folder).map((name): [string, string] => [
        name.replace(/\.tsx?$/, ''),
        readFileSync(join(folder, name), 'utf8'),
      ]),
    ),
  )
  const rules = readRules(componentsCss()).map((rule) => ({
    text: JSON.stringify(rule),
    blocks: blocksIn(rule.selector),
  }))

  /** The code of a file, then of the ones it uses that are not exported: they have no page. */
  const codeOf = (file: string, seen = new Set<string>()): string => {
    if (seen.has(file)) return ''
    seen.add(file)
    const code = files.get(file) ?? ''
    const helpers = [...code.matchAll(/from '\.\/([\w-]+)'/g)]
      .flatMap(([, name]) => name ?? [])
      .filter((name) => !exported.has(name))
    return [code, ...helpers.map((name) => codeOf(name, seen))].join('\n')
  }

  return Object.fromEntries(
    [...exported].toSorted().map((file) => {
      const code = codeOf(file)
      // Some props are written next to another component: most of the ones of Combobox, by Select.
      const props = JSON.stringify(
        api.filter((component) => component.file === file),
        // Where the file is says nothing to who reads the page.
        (key, value: unknown) => (key === 'path' ? undefined : value),
      )
      const own = [...blocksIn(code)].filter((block) => !SHARED.has(block))
      const style = rules.filter(({ blocks }) => isAbout(blocks, own))
      return [
        file,
        { code: hash(code + props), style: hash(style.map((rule) => rule.text).join('\n')) },
      ]
    }),
  )
}

const readReviews = (): Fingerprints => JSON.parse(readFileSync(REVIEWS, 'utf8'))

/** What changed since the last review. */
export function compare(now: Fingerprints, reviewed: Fingerprints): Change[] {
  const changed = Object.entries(now).flatMap(([file, print]): Change[] => {
    const before = reviewed[file]
    if (!before) return [{ file, why: 'new' }]
    const code = before.code !== print.code
    const style = before.style !== print.style
    if (code && style) return [{ file, why: 'code and style' }]
    if (code) return [{ file, why: 'code' }]
    return style ? [{ file, why: 'style' }] : []
  })
  const removed = Object.keys(reviewed).filter((file) => !(file in now))
  return [...changed, ...removed.map((file): Change => ({ file, why: 'removed' }))]
}

/** The pages to read again. */
export const pending = (): Change[] => compare(fingerprints(), readReviews())

/** The id of the page that describes a file. */
const pageOf = (file: string): string | undefined =>
  CATALOG.flatMap(({ entries }) => entries).find(({ files }) => files.includes(file))?.id

/** One line per page to read again. */
export function describe(changes: Change[]): string {
  return changes
    .map(({ file, why }) => {
      if (why === 'removed') return `  ${file}: removed, to take off`
      const page = pageOf(file)
      const where = page ? `page "${page}"` : 'no page yet'
      return `  ${file}: ${why === 'new' ? 'new' : `${why} changed`}, ${where}`
    })
    .join('\n')
}

/** Signs these pages, or says why it cannot. */
function sign(names: string[], changes: Change[]): string | undefined {
  const unknown = names.filter((name) => !changes.some(({ file }) => file === name))
  if (unknown.length > 0)
    return `Nothing to review for: ${unknown.join(', ')}. Pending:\n${describe(changes)}`

  const now = fingerprints()
  const homeless = names.filter((name) => now[name] && !pageOf(name))
  if (homeless.length > 0) return `No page in catalog.ts for: ${homeless.join(', ')}`

  const reviews = new Map(Object.entries(readReviews()))
  for (const name of names) {
    const print = now[name]
    if (print) reviews.set(name, print)
    else reviews.delete(name)
  }
  const sorted = [...reviews].toSorted(([a], [b]) => a.localeCompare(b))
  writeFileSync(REVIEWS, `${JSON.stringify(Object.fromEntries(sorted), null, 2)}\n`)
  return undefined
}

function run(names: string[]): void {
  const changes = pending()
  if (names.length === 0) {
    if (changes.length === 0) {
      console.log('Every page is up to date with its component.')
      return
    }
    console.log(`Pages to read again:\n${describe(changes)}\n`)
    console.log('Follow docs/component-docs.md, then: bun run docs:review <names>')
    process.exitCode = 1
    return
  }

  const problem = sign(names, changes)
  if (problem) {
    console.error(problem)
    process.exitCode = 1
    return
  }
  console.log(`Reviewed: ${names.join(', ')}. Commit apps/web/docs-reviews.json with the change.`)
}

if (import.meta.main) run(process.argv.slice(2))
