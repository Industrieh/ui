import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readApi } from '../apps/web/scripts/api'

/* The habits of `docs/conventions.md` that no type, no linter and no other test keeps. */

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')
/** The files of a folder, folders under it included, each with its code. */
const filesOf = (folder: string) =>
  [...new Bun.Glob('**/*.{ts,tsx}').scanSync(join(root, folder))].map((file) => ({
    // Forward slashes on Windows too.
    file: file.replaceAll('\\', '/'),
    code: read(join(folder, file)),
  }))

const page = read('docs/conventions.md')
const sources = [...filesOf('packages/ui-react/src'), ...filesOf('packages/ui-charts/src')]
const components = sources.filter(({ file }) => /^components\/.*\.tsx$/.test(file))
const api = readApi()

test('what a second component takes from `lib/` has its line in the page', () => {
  const taken = components.flatMap(({ code }) =>
    // A type says nothing to do: `import { type Tone, useToneLabel } from '../lib/tone'`.
    [...code.matchAll(/^import \{([^}]+)\} from '\.\.\/lib\/.+'$/gm)]
      .flatMap(([, names]) => names!.split(',').map((name) => name.trim()))
      .filter((name) => name && !name.startsWith('type ')),
  )
  const shared = [...new Set(taken.filter((name, i) => taken.indexOf(name) < i))]
  expect(shared).toContain('useValue')
  expect(shared.filter((name) => !page.includes(`\`${name}\``))).toEqual([])
})

test('every name of the page is still in the code', () => {
  const code = [
    ...sources,
    ...filesOf('packages/ui-react/tests'),
    ...filesOf('apps/web/src/examples'),
  ]
    .map((it) => it.code)
    .join('\n')
  const names = [...page.matchAll(/`<?([A-Za-z]\w+)>?`/g)].map(([, name]) => name!)
  expect(names.length).toBeGreaterThan(100)
  expect(names.filter((name) => !new RegExp(String.raw`\b${name}\b`).test(code))).toEqual([])
})

test('a part that no entry exports says that it is internal', () => {
  const entries = sources.filter(({ file }) => !file.includes('/')).map(({ code }) => code)
  const parts = components.filter(({ file }) => {
    const path = `'./${file.replace('.tsx', '')}'`
    return !entries.some((code) => code.includes(`export * from ${path}`))
  })
  expect(parts).not.toEqual([])
  const silent = parts.filter(({ code }) => !/^(\/\*\*| \*) Internal: /m.test(code))
  expect(silent.map(({ file }) => file)).toEqual([])
})

test('React is imported whole: `React.useState` says where it comes from', () => {
  const pieces = sources.filter(({ code }) =>
    /^import (?!(type )?\* as React ).*'react'$/m.test(code),
  )
  expect(pieces.map(({ file }) => file)).toEqual([])
})

test('a callback gives a value, never the event', () => {
  const callbacks = api.flatMap(({ name, props, shapes }) =>
    [props, ...shapes.map((shape) => shape.props)]
      .flat()
      .filter((prop) => /^on[A-Z]/.test(prop.name))
      .map((prop) => ({ of: `${name} ${prop.name}`, type: prop.type })),
  )
  expect(callbacks).toContainEqual({ of: 'Stepper onChange', type: '(value: number) => void' })
  const others = callbacks.filter(
    ({ type }) => !/^\([^)]*\) => void$/.test(type) || /Event/.test(type),
  )
  expect(others).toEqual([])
})

// Without it, the sign can go alone to the next line.
test('in French, a sign has its no-break space, in the label', () => {
  const [, french] = /^const fr = \{$([^]*?)^\}$/m.exec(
    read('packages/ui-react/src/lib/labels.ts'),
  )!
  const labels = [...french!.matchAll(/^ {2}\w+: (['"])(.*)\1,$/gm)].map(([, , label]) => label!)
  expect(labels.length).toBeGreaterThan(40)
  expect(labels.filter((label) => /(?<!\\u00A0)[:;?!]/.test(label))).toEqual([])
})

test('an example only imports the packages: what is shown is what an app writes', () => {
  const imports = filesOf('apps/web/src/examples').flatMap(({ file, code }) =>
    [...code.matchAll(/^import .* from '([^']+)'$/gm)].map(([, from]) => ({ file, from: from! })),
  )
  expect(imports).not.toEqual([])
  const others = imports.filter(
    ({ from }) => !/^(react|@industrieh\/ui-react(\/\w+)?|@industrieh\/ui-charts)$/.test(from),
  )
  expect(others).toEqual([])
})
