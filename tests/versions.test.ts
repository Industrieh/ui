import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

/** What the pattern captures, everywhere in the file. */
const all = (path: string, pattern: RegExp) => [...read(path).matchAll(pattern)].map((m) => m[1])

const workflows = readdirSync(join(root, '.github/workflows')).map(
  (name) => `.github/workflows/${name}`,
)

test('everyone uses the Bun of mise.toml', () => {
  const [bun] = all('mise.toml', /^bun = "(.+)"$/gm)
  expect(bun).toBeDefined()
  for (const doc of ['README.md', 'CLAUDE.md'])
    expect(all(doc, /\bBun (\d+\.\d+\.\d+)/g)).toEqual([bun])
  for (const workflow of workflows) {
    const versions = all(workflow, /bun-version: (.+)/g)
    expect(versions).toEqual(versions.map(() => bun))
    // An action without a version would take the latest Bun.
    expect(all(workflow, /(oven-sh\/setup-bun)@/g)).toHaveLength(versions.length)
  }
})

test('the packages are tried on the oldest Node they promise', () => {
  const [oldest] = all('.github/workflows/ci.yml', /^ +node: \[(\d+)/gm)
  for (const name of ['ui-react', 'ui-styles', 'ui-motion', 'ui-charts'])
    expect(all(`packages/${name}/package.json`, /"node": ">=(\d+)"/g)).toEqual([oldest])
})
