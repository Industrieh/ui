/**
 * Reads the props of every component in the types of `ui-react` and `ui-charts`, with their comments and their
 * default values. The site shows them: a table of props can never drift from the code.
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

import type { ESTree, Plugin } from 'vite'

import type { ComponentDoc, ShapeDoc } from '../../src/site/api'
import { cannotRead, docOf, readSource, type Source, type Statement, textOf } from './syntax'
import { readTypes, type TypeReader } from './types'

const PACKAGES = join(import.meta.dirname, '../../../../packages')

/** The packages that have components. The name of a file is only in one of them. */
export const SOURCES: string[] = ['ui-react/src', 'ui-charts/src'].map((path) =>
  join(PACKAGES, path),
)

/** What an app imports, and the file behind it. */
const ENTRIES = [
  { from: '@industrieh/ui-react', file: 'ui-react/src/index.ts' },
  { from: '@industrieh/ui-react/desktop', file: 'ui-react/src/desktop.ts' },
  { from: '@industrieh/ui-react/docs', file: 'ui-react/src/docs.ts' },
  { from: '@industrieh/ui-charts', file: 'ui-charts/src/index.ts' },
]

/** Every component that the packages export, in the order of their files. */
export function readApi(): ComponentDoc[] {
  const files = new Map(
    SOURCES.map((source) => join(source, 'components'))
      .flatMap((folder) => readdirSync(folder).map((name) => readSource(join(folder, name))))
      .map((source) => [source.name, source]),
  )
  const types = readTypes([
    ...files.values(),
    ...[
      'ui-react/src/lib/highlight.ts',
      'ui-react/src/lib/tone.ts',
      'ui-charts/src/lib/series.ts',
    ].map((path) => readSource(join(PACKAGES, path))),
  ])

  return ENTRIES.flatMap(({ from, file: entry }) => {
    const folder = entry.replace(/[^/]+$/, 'components')
    return exportedFiles(readSource(join(PACKAGES, entry))).flatMap((file) => {
      const source = files.get(file)
      if (!source) throw new Error(`${entry} exports ${file}, which does not exist`)
      return source.statements.flatMap((statement) => {
        const component = readComponent(statement, source, types)
        return component
          ? [{ ...component, file, path: `packages/${folder}/${file}.tsx`, from }]
          : []
      })
    })
  })
}

/** The files of `components/` that an entry exports. */
const exportedFiles = (entry: Source): string[] =>
  entry.statements.flatMap((statement) => {
    if (statement.type !== 'ExportAllDeclaration' && statement.type !== 'ExportNamedDeclaration')
      return []
    const file = /^\.\/components\/(.+)$/.exec(statement.source?.value ?? '')?.[1]
    if (!file || statement.exportKind === 'type') return []
    // Name by name, a component could be forgotten here without a word.
    return statement.type === 'ExportAllDeclaration' ? [file] : cannotRead(entry, statement)
  })

/** `export function Button({ variant = 'secondary', … }: ButtonProps)`, or nothing. */
export function readComponent(
  statement: Statement,
  source: Source,
  types: TypeReader,
): Omit<ComponentDoc, 'file' | 'from' | 'path'> | undefined {
  const component = statement.type === 'ExportNamedDeclaration' && statement.declaration
  if (!component || component.type !== 'FunctionDeclaration' || !component.id) return undefined
  const { name } = component.id
  if (!/^[A-Z]/.test(name)) return undefined

  const [param] = component.params
  if (param?.type !== 'ObjectPattern' || !param.typeAnnotation)
    return cannotRead(source, component.id)
  const { props, attributes } = types.membersOf(param.typeAnnotation.typeAnnotation, source)
  const shapes: ShapeDoc[] = []
  const list = types.describe(props, shapes, { defaults: defaultsOf(param, source) })
  return {
    name,
    description: docOf(source, statement),
    // What must be given comes first.
    props: [...list.filter((prop) => prop.required), ...list.filter((prop) => !prop.required)],
    attributes,
    shapes,
  }
}

/** The default values, as they are written: `'secondary'`, `100`. */
function defaultsOf({ properties }: ESTree.ObjectPattern, source: Source): Map<string, string> {
  const defaults = new Map<string, string>()
  for (const property of properties) {
    if (property.type !== 'Property' || property.value.type !== 'AssignmentPattern') continue
    const { right } = property.value
    // A constant would only show its name: the comment says what it stands for.
    if (property.key.type === 'Identifier' && right.type !== 'Identifier')
      defaults.set(property.key.name, textOf(source, right))
  }
  return defaults
}

const ID = 'virtual:api'

/** Gives the site `virtual:api`, read again when a component changes. */
export function apiPlugin(): Plugin {
  return {
    name: 'industrieh-api',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load: (id) => (id === `\0${ID}` ? `export default ${JSON.stringify(readApi())}` : undefined),
    hotUpdate({ file, modules }) {
      if (!SOURCES.some((source) => file.startsWith(source))) return
      const api = this.environment.moduleGraph.getModuleById(`\0${ID}`)
      return api ? [...modules, api] : undefined
    },
  }
}
