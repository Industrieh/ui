import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const ROOT: string = join(import.meta.dirname, '../../../..')
export const WEB: string = join(ROOT, 'apps/web')

/** Everything the build makes or needs, out of git. */
export const WORK: string = join(ROOT, '.design-system')

/** What is sent to claude.ai. */
export const PROJECT: string = join(WORK, 'project')

export function write(path: string, content: string | Uint8Array): void {
  const full = join(PROJECT, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
}
