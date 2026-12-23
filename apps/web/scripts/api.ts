/**
 * Reads the props of every component in the types of `ui-react`, with their comments and their
 * default values. The site shows them: a table of props can never drift from the code.
 *
 * It reads the syntax only, with the parser that comes with Vite. It knows the few ways this
 * repository writes props, and throws on anything else.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { parseSync, type Plugin } from 'vite'

import type { ComponentDoc, PropDoc, ShapeDoc } from '../src/site/api'

const SRC = fileURLToPath(new URL('../../../packages/ui-react/src', import.meta.url))

interface Node {
  type: string
  start: number
  end: number
  // The tree of the parser, read by hand below.
  [key: string]: any
}

interface Source {
  name: string
  code: string
  body: Node[]
  comments: Node[]
}

/** A type declared with a name, and the file it is in. */
interface Declared {
  source: Source
  node: Node
  /** Where its comment ends. */
  start: number
}

function read(path: string): Source {
  const code = readFileSync(path, 'utf8')
  const { program, comments, errors } = parseSync(path, code)
  if (errors.length > 0) throw new Error(`${path}: ${errors[0]!.message}`)
  return {
    name: basename(path).replace(/\.tsx?$/, ''),
    code,
    body: program.body as unknown as Node[],
    comments: comments as unknown as Node[],
  }
}

/** The JSDoc right before a position, on one line. */
function docBefore({ code, comments }: Source, start: number): string {
  const comment = comments.findLast((c) => c.end <= start)
  if (!comment?.value.startsWith('*') || code.slice(comment.end, start).trim()) return ''
  return comment.value
    .slice(1)
    .split('\n')
    .map((line: string) => line.replace(/^\s*\*? ?/, '').trim())
    .join(' ')
    .trim()
}

const TAGS: Record<string, string> = {
  AnchorHTMLAttributes: 'a',
  ButtonHTMLAttributes: 'button',
  HTMLAttributes: 'section',
  InputHTMLAttributes: 'input',
  LiHTMLAttributes: 'li',
}

/** `React.HTMLAttributes` → `HTMLAttributes`. */
const nameOf = (node: Node): string =>
  node.type === 'TSQualifiedName'
    ? node.right.name
    : node.type === 'MemberExpression'
      ? node.property.name
      : node.name

function fail(source: Source, node: Node): never {
  const text = source.code.slice(node.start, node.end)
  throw new Error(`${source.name}.tsx: scripts/api.ts cannot read \`${text}\``)
}

export function readApi(): ComponentDoc[] {
  const folder = join(SRC, 'components')
  const sources = readdirSync(folder)
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => read(join(folder, file)))

  const types = new Map<string, Declared>()
  for (const source of [...sources, read(join(SRC, 'lib/tone.ts'))]) {
    for (const statement of source.body) {
      const node = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
      if (node?.type === 'TSInterfaceDeclaration' || node?.type === 'TSTypeAliasDeclaration')
        types.set(node.id.name, { source, node, start: statement.start })
    }
  }

  /** The strings of a union, `Tone` and `Exclude<Tone, 'muted'>` included. */
  const literals = (node: Node): string[] | null => {
    if (node.type === 'TSLiteralType' && typeof node.literal.value === 'string')
      return [`'${node.literal.value}'`]
    if (node.type === 'TSUnionType') {
      const parts = (node.types as Node[]).map(literals)
      return parts.every((p) => p !== null) ? parts.flat() : null
    }
    if (node.type !== 'TSTypeReference') return null
    const name = nameOf(node.typeName)
    if (name === 'Exclude') {
      const [all, out] = (node.typeArguments.params as Node[]).map(literals)
      return all && out ? all.filter((l) => !out.includes(l)) : null
    }
    const alias = types.get(name)
    return alias?.node.type === 'TSTypeAliasDeclaration'
      ? literals(alias.node.typeAnnotation)
      : null
  }

  interface Found {
    source: Source
    node: Node
  }
  interface Members {
    props: Map<string, Found>
    attributes: string[]
  }

  /** The props of a type: its own, those it extends, and the tags it takes the attributes of. */
  const members = (source: Source, node: Node): Members => {
    const props = new Map<string, Found>()
    const attributes: string[] = []
    const take = (from: Members) => {
      for (const [name, found] of from.props) props.set(name, found)
      attributes.push(...from.attributes)
    }
    const own = (list: Node[]) => {
      for (const member of list) props.set(member.key.name, { source, node: member })
    }
    const reference = (name: string, args: Node[]): Members => {
      if (TAGS[name]) return { props: new Map(), attributes: [TAGS[name]] }
      if (name === 'ComponentProps')
        return { props: new Map(), attributes: [args[0]!.literal.value] }
      if (name === 'Omit') {
        const all = members(source, args[0]!)
        for (const l of literals(args[1]!) ?? []) all.props.delete(l.slice(1, -1))
        return all
      }
      const declared = types.get(name)
      return declared ? members(declared.source, declared.node) : fail(source, node)
    }

    switch (node.type) {
      case 'TSInterfaceDeclaration':
        for (const e of node.extends as Node[])
          take(reference(nameOf(e.expression), e.typeArguments?.params ?? []))
        own(node.body.body)
        break
      case 'TSTypeAliasDeclaration':
        take(members(source, node.typeAnnotation))
        break
      case 'TSTypeLiteral':
        own(node.members)
        break
      case 'TSTypeReference':
        take(reference(nameOf(node.typeName), node.typeArguments?.params ?? []))
        break
      case 'TSParenthesizedType':
        take(members(source, node.typeAnnotation))
        break
      case 'TSIntersectionType':
        for (const part of node.types as Node[]) take(members(source, part))
        break
      case 'TSUnionType':
        // Either a link or a button: a prop is required when every kind requires it.
        {
          const kinds = (node.types as Node[]).map((part) => members(source, part))
          for (const kind of kinds.toReversed()) {
            for (const [name, found] of kind.props) {
              const optional = kinds.some((k) => k.props.get(name)?.node.optional !== false)
              props.set(name, { ...found, node: { ...found.node, optional } })
            }
          }
          attributes.push(...kinds.flatMap((k) => k.attributes))
        }
        break
      default:
        fail(source, node)
    }
    return { props, attributes }
  }

  /** The type of a prop as text. The objects it is made of are added to `shapes`. */
  const typeText = (source: Source, node: Node, path: string, shapes: ShapeDoc[]): string => {
    const again = (n: Node, at = path) => typeText(source, n, at, shapes)
    const strings = literals(node)
    if (strings) return strings.join(' | ')
    switch (node.type) {
      case 'TSArrayType': {
        const item = again(node.elementType, `${path}[]`)
        return /[ |]/.test(item) && !item.startsWith('(') ? `(${item})[]` : `${item}[]`
      }
      case 'TSParenthesizedType':
        return `(${again(node.typeAnnotation)})`
      case 'TSUnionType':
        return (node.types as Node[]).map((n) => again(n)).join(' | ')
      case 'TSTypeLiteral': {
        // Its place is kept before the shapes inside it.
        const shape: ShapeDoc = { name: path, description: '', props: [] }
        shapes.push(shape)
        shape.props = list(members(source, node).props, `${path}.`, shapes)
        return 'object'
      }
      case 'TSIndexedAccessType': {
        const key = node.indexType.literal.value as string
        // The child of a Tooltip: one element, typed by React Aria.
        if (nameOf(node.objectType.typeName) === 'ComponentProps') return 'ReactElement'
        const found = members(source, node.objectType).props.get(key) ?? fail(source, node)
        return typeText(found.source, found.node.typeAnnotation.typeAnnotation, path, shapes)
      }
      case 'TSTypeReference': {
        const name = nameOf(node.typeName)
        const declared = types.get(name)
        if (declared && !shapes.some((s) => s.name === name)) {
          const shape: ShapeDoc = {
            name,
            description: docBefore(declared.source, declared.start),
            props: [],
          }
          shapes.push(shape)
          shape.props = list(members(declared.source, declared.node).props, `${name}.`, shapes)
        }
        return name
      }
      default:
        return source.code
          .slice(node.start, node.end)
          .replaceAll('React.', '')
          .replaceAll(/\s+/g, ' ')
    }
  }

  const list = (
    props: Map<string, Found>,
    path: string,
    shapes: ShapeDoc[],
    defaults: Map<string, string> = new Map(),
  ): PropDoc[] =>
    [...props].map(([name, { source, node }]) => ({
      name,
      type: typeText(source, node.typeAnnotation.typeAnnotation, path + name, shapes),
      required: !node.optional && !defaults.has(name),
      default: defaults.get(name),
      description: docBefore(source, node.start),
    }))

  /** What an entry file exports: whole files, or some names of a file. */
  const exported = (entry: string) => {
    const files = new Map<string, Set<string> | null>()
    for (const s of read(join(SRC, `${entry}.ts`)).body) {
      const file = s.source?.value.match(/^\.\/components\/(.+)$/)?.[1]
      if (!file) continue
      const names = s.specifiers?.map((n: Node) => n.exported.name)
      files.set(file, s.type === 'ExportAllDeclaration' ? null : new Set(names))
    }
    return files
  }

  return [
    ['index', '@industrieh/ui-react'],
    ['desktop', '@industrieh/ui-react/desktop'],
  ].flatMap(([entry, from]) =>
    [...exported(entry!)].flatMap(([file, names]) => {
      const source = sources.find((s) => s.name === file)
      if (!source) throw new Error(`${entry}.ts exports ${file}, which does not exist`)
      return source.body.flatMap((s): ComponentDoc[] => {
        const fn = s.type === 'ExportNamedDeclaration' ? s.declaration : null
        const name = fn?.type === 'FunctionDeclaration' ? (fn.id.name as string) : ''
        if (!/^[A-Z]/.test(name) || (names && !names.has(name))) return []

        const param = fn.params[0] as Node
        const defaults = new Map<string, string>()
        for (const p of param.properties as Node[]) {
          // A constant would only show its name: the comment says what it stands for.
          if (p.value?.type === 'AssignmentPattern' && p.value.right.type !== 'Identifier')
            defaults.set(p.key.name, source.code.slice(p.value.right.start, p.value.right.end))
        }

        const shapes: ShapeDoc[] = []
        const { props, attributes } = members(source, param.typeAnnotation.typeAnnotation)
        const docs = list(props, '', shapes, defaults)
        return [
          {
            name,
            file,
            from: from!,
            description: docBefore(source, s.start),
            // What must be given comes first.
            props: [...docs.filter((p) => p.required), ...docs.filter((p) => !p.required)],
            attributes,
            shapes,
          },
        ]
      })
    }),
  )
}

const ID = 'virtual:api'

/** Gives the site `virtual:api`, read again when a component changes. */
export function apiPlugin(): Plugin {
  return {
    name: 'industrieh-api',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load: (id) => (id === `\0${ID}` ? `export default ${JSON.stringify(readApi())}` : undefined),
    hotUpdate({ file, modules }) {
      if (!file.startsWith(SRC)) return
      const api = this.environment.moduleGraph.getModuleById(`\0${ID}`)
      return api ? [...modules, api] : undefined
    },
  }
}
