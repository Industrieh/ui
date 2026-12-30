/**
 * Whether claude.ai shows this repository as it is: `docs/design-system.json` holds a fingerprint of
 * everything the design system is made from, taken when it was last sent.
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

import { ROOT } from './paths'

const RECORD = join(ROOT, 'docs/design-system.json')

/**
 * A change to one of these files puts claude.ai behind. Not `bun.lock`, which changes with every tool:
 * a new version of React or of React Aria goes there with the next change.
 */
export const INPUTS: string[] = [
  'packages/ui-styles/tokens.json',
  'packages/ui-styles/accents.json',
  'packages/ui-styles/src',
  'packages/ui-styles/scripts',
  'packages/ui-styles/fonts',
  'packages/ui-react/src',
  'packages/ui-react/styles.css',
  'packages/ui-react/package.json',
  'packages/ui-charts/src',
  'packages/ui-charts/package.json',
  'apps/web/src/examples',
  'apps/web/src/docs.ts',
  'apps/web/src/catalog.ts',
  'apps/web/src/site/links.ts',
  'apps/web/scripts/api',
  'apps/web/scripts/design-system',
  'docs/guidelines.md',
  'docs/method.md',
  'brand',
]

export interface Sync {
  /** The fingerprint of the inputs that claude.ai shows. */
  inputs: string
  /** The commit they were built from. */
  commit: string
  /** The day it was sent: `2026-12-31`. */
  at: string
}

/**
 * The files of a folder, or the file itself. Not the hidden ones, like the `.DS_Store` of macOS.
 * With forward slashes: with the `\` of Windows, the same files would give another hash.
 */
function filesIn(path: string): string[] {
  const full = join(ROOT, path)
  if (statSync(full).isFile()) return [path]
  return readdirSync(full, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
}

/** One hash for all the inputs: the same files give the same hash. */
export function fingerprint(): string {
  const hash = createHash('sha256')
  for (const file of INPUTS.flatMap(filesIn).toSorted()) {
    hash.update(`${file}\0`)
    hash.update(readFileSync(join(ROOT, file)))
  }
  return hash.digest('hex').slice(0, 16)
}

/** Whether something changed since the design system was last sent. */
export function isBehind(): boolean {
  if (!existsSync(RECORD)) return true
  const { inputs } = JSON.parse(readFileSync(RECORD, 'utf8')) as Sync
  return inputs !== fingerprint()
}

/** Says that claude.ai now shows the inputs as they are. */
export function recordSync(commit: string): Sync {
  const sync = { inputs: fingerprint(), commit, at: new Date().toISOString().slice(0, 10) }
  writeFileSync(RECORD, `${JSON.stringify(sync, null, 2)}\n`)
  return sync
}
