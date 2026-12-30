import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

test('the READMEs install the version that was published last', () => {
  // The betas are published under `beta`: without the tag, npm gives an older version.
  const pre = existsSync(join(root, '.changeset/pre.json'))
    ? (JSON.parse(read('.changeset/pre.json')) as { mode: string; tag: string })
    : undefined
  const tag = pre?.mode === 'pre' ? `@${pre.tag}` : ''

  const packages = ['ui-react', 'ui-styles', 'ui-motion', 'ui-charts'].map(
    (name) => `packages/${name}/README.md`,
  )
  for (const path of ['README.md', ...packages]) {
    const commands = read(path).match(/^(?:bun add|npm install) @industrieh.*$/gm) ?? []
    expect(commands).toHaveLength(2)
    const names = commands.flatMap((command) => command.match(/@industrieh\/\S+/g) ?? [])
    expect(
      names.map((name) => name.replace(/^@industrieh\/ui-(react|styles|motion|charts)/, '')),
    ).toEqual(names.map(() => tag))
  }
})

// A file left out of the package, or a wrong path, only shows once it is installed.
test('the smoke test loads every stylesheet that an app can import', () => {
  const tried = [...read('scripts/smoke.mjs').matchAll(/'(@industrieh\/\S+\.css)'/g)].map(
    ([, name = '']) => name,
  )
  const names = ['ui-react', 'ui-styles', 'ui-motion', 'ui-charts'].flatMap((name) => {
    const { exports } = JSON.parse(read(`packages/${name}/package.json`)) as { exports: object }
    return Object.keys(exports).map((path) => `@industrieh/${name}${path.slice(1)}`)
  })
  const missing = names.filter((name) => {
    // `themes/*.css`: one of them is enough.
    const pattern = new RegExp(
      `^${name.replaceAll('.', String.raw`\.`).replace('*', String.raw`[\w-]+`)}$`,
    )
    return name.endsWith('.css') && !tried.some((one) => pattern.test(one))
  })
  expect(missing).toEqual([])
})
