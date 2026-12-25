import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')

/** This file, and the French translation shown by apps in French. The rest is in English. */
const ALLOWED = new Set(['tests/english.test.ts', 'packages/ui-react/src/lib/labels.ts'])

const TEXT = /\.(ts|tsx|mjs|css|json|md|html|yml|toml|svg|webmanifest)$|(^|\/)\.[a-z]+rc$/
const FRENCH = /[àâçéèêëîïôùûœ«»]/i

/** Lines that hold French characters, as `file:line: text`. */
function frenchLines(file: string): string[] {
  return readFileSync(join(root, file), 'utf8')
    .split('\n')
    .flatMap((line, i) =>
      FRENCH.test(line) ? [`${file}:${i + 1}: ${line.trim().slice(0, 80)}`] : [],
    )
}

test('the repository is in English', () => {
  const listed = Bun.spawnSync(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
  })
  expect(listed.exitCode).toBe(0)

  const files = listed.stdout
    .toString()
    .split('\n')
    // A deleted file stays listed until the next commit.
    .filter((file) => TEXT.test(file) && !ALLOWED.has(file) && existsSync(join(root, file)))

  expect(files.length).toBeGreaterThan(50)
  expect(files.filter((file) => FRENCH.test(file))).toEqual([])
  expect(files.flatMap(frenchLines)).toEqual([])
})
