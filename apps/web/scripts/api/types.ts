/**
 * Reads the props in the types of the components. It knows the few ways this repository writes them,
 * and throws on anything else.
 */
import type { ESTree } from 'vite'

import type { PropDoc, ShapeDoc } from '../../src/site/api'
import { cannotRead, docOf, type Source, textOf } from './syntax'

/** A prop, where its type declares it. */
export interface Prop {
  source: Source
  node: ESTree.TSPropertySignature
  type: ESTree.TSType
  optional: boolean
}

interface Members {
  props: Map<string, Prop>
  /** The tags whose attributes it takes too: `button`. */
  attributes: string[]
}

export interface TypeReader {
  /** The props of a type: its own, and the ones it gets from others. */
  membersOf: (type: ESTree.TSType, source: Source) => Members
  /** Props as the site shows them. The objects they are made of are added to `shapes`. */
  describe: (
    props: Map<string, Prop>,
    shapes: ShapeDoc[],
    options?: { defaults?: Map<string, string>; path?: string },
  ) => PropDoc[]
}

/** An interface or a type, with a name. */
interface Declared {
  source: Source
  node: ESTree.TSInterfaceDeclaration | ESTree.TSTypeAliasDeclaration
  /** With its `export`: its comment is above. */
  statement: ESTree.Span
  exported: boolean
}

/** The kinds of types that are shown as they are written. */
const AS_WRITTEN = new Set<ESTree.TSType['type']>([
  'TSBooleanKeyword',
  'TSFunctionType',
  'TSLiteralType',
  'TSNullKeyword',
  'TSNumberKeyword',
  'TSStringKeyword',
])

function declaredIn(source: Source): Declared[] {
  return source.statements.flatMap((statement) => {
    const exported = statement.type === 'ExportNamedDeclaration'
    const node = exported ? statement.declaration : statement
    return node?.type === 'TSInterfaceDeclaration' || node?.type === 'TSTypeAliasDeclaration'
      ? [{ source, node, statement, exported }]
      : []
  })
}

/** `React.ComponentProps` → `ComponentProps`. */
function lastName(node: ESTree.TSTypeName | ESTree.Expression): string | undefined {
  if (node.type === 'Identifier') return node.name
  if (node.type === 'TSQualifiedName') return node.right.name
  if (node.type === 'MemberExpression' && !node.computed) return node.property.name
  return undefined
}

/** The props written between braces. */
function written(signatures: ESTree.TSSignature[], source: Source): Members {
  const props = new Map<string, Prop>()
  for (const node of signatures) {
    if (node.type !== 'TSPropertySignature' || node.key.type !== 'Identifier')
      return cannotRead(source, node)
    const type = node.typeAnnotation?.typeAnnotation ?? cannotRead(source, node)
    // `busy?: undefined` says that this kind does not take it.
    if (type.type === 'TSUndefinedKeyword') continue
    props.set(node.key.name, { source, node, type, optional: node.optional })
  }
  return { props, attributes: [] }
}

/** Several types at once. When two of them have the same prop, the last one says what it is. */
function together(parts: Members[]): Members {
  return {
    props: new Map(parts.flatMap(({ props }) => [...props])),
    attributes: parts.flatMap(({ attributes }) => attributes),
  }
}

/** One kind or another: a button, or a link. A prop is required when every kind requires it. */
function either(kinds: Members[]): Members {
  const { props, attributes } = together(kinds)
  for (const name of props.keys()) {
    const found = kinds.map((kind) => kind.props.get(name))
    const first = found.find((prop) => prop !== undefined)
    // The first kind that has it is the usual one: its comment is the right one.
    if (first) props.set(name, { ...first, optional: found.some((prop) => prop?.optional ?? true) })
  }
  return { props, attributes }
}

export function readTypes(sources: Source[]): TypeReader {
  const declared = sources.flatMap(declaredIn)

  /** A type by its name: from the same file, or exported by another one. */
  const find = (name: string | undefined, from: Source): Declared | undefined => {
    const named = declared.filter(({ node }) => node.id.name === name)
    return named.find(({ source }) => source === from) ?? named.find(({ exported }) => exported)
  }

  /** The values of `'a' | 'b'`, of `Tone`, of `Exclude<Tone, 'muted'>`. */
  const stringsOf = (type: ESTree.TSType, source: Source): string[] | undefined => {
    if (type.type === 'TSLiteralType') {
      const { literal } = type
      return literal.type === 'Literal' && typeof literal.value === 'string'
        ? [literal.value]
        : undefined
    }
    if (type.type === 'TSUnionType') {
      const parts = type.types.map((part) => stringsOf(part, source))
      return parts.every((part) => part !== undefined) ? parts.flat() : undefined
    }
    if (type.type !== 'TSTypeReference') return undefined

    const name = lastName(type.typeName)
    const [all, without] = type.typeArguments?.params ?? []
    if (name === 'Exclude' && all && without) {
      const out = new Set(stringsOf(without, source))
      return stringsOf(all, source)?.filter((value) => !out.has(value))
    }
    const alias = find(name, source)
    return alias?.node.type === 'TSTypeAliasDeclaration'
      ? stringsOf(alias.node.typeAnnotation, alias.source)
      : undefined
  }

  const membersOf = (type: ESTree.TSType, source: Source): Members => {
    switch (type.type) {
      case 'TSTypeLiteral':
        return written(type.members, source)
      case 'TSTypeReference':
        return named(type.typeName, source, type.typeArguments?.params)
      case 'TSParenthesizedType':
        return membersOf(type.typeAnnotation, source)
      case 'TSIntersectionType':
        return together(type.types.map((part) => membersOf(part, source)))
      case 'TSUnionType':
        return either(type.types.map((part) => membersOf(part, source)))
      default:
        return cannotRead(source, type)
    }
  }

  /** `BoxProps`, `React.ComponentProps<'section'>`, `Omit<SelectProps, 'onChange'>`. */
  const named = (
    name: ESTree.TSTypeName | ESTree.Expression,
    source: Source,
    [first, second]: ESTree.TSType[] = [],
  ): Members => {
    switch (lastName(name)) {
      case 'ComponentProps': {
        const attributes = first && stringsOf(first, source)
        return attributes ? { props: new Map(), attributes } : cannotRead(source, name)
      }
      case 'Omit': {
        const without = second && stringsOf(second, source)
        if (!first || !without) return cannotRead(source, name)
        const { props, attributes } = membersOf(first, source)
        for (const prop of without) props.delete(prop)
        return { props, attributes }
      }
      default:
        return membersOfDeclared(find(lastName(name), source) ?? cannotRead(source, name))
    }
  }

  const membersOfDeclared = ({ node, source }: Declared): Members =>
    node.type === 'TSTypeAliasDeclaration'
      ? membersOf(node.typeAnnotation, source)
      : together([
          ...node.extends.map((parent) =>
            named(parent.expression, source, parent.typeArguments?.params),
          ),
          written(node.body.body, source),
        ])

  /** The prop behind `ButtonProps['size']`. */
  const propAt = (type: ESTree.TSIndexedAccessType, source: Source): Prop => {
    const key = stringsOf(type.indexType, source)?.[0] ?? cannotRead(source, type)
    return membersOf(type.objectType, source).props.get(key) ?? cannotRead(source, type)
  }

  /** A type as text. `path` names the objects inside it, which have no name: `items[]`. */
  const show = (type: ESTree.TSType, source: Source, path: string, shapes: ShapeDoc[]): string => {
    const strings = stringsOf(type, source)
    if (strings) return strings.map((value) => `'${value}'`).join(' | ')

    /** An object, described below the props. Its place is kept before the ones inside it. */
    const addShape = (
      name: string,
      description: string,
      props: Map<string, Prop>,
      inside: string,
    ) => {
      const shape: ShapeDoc = { name, description, props: [] }
      shapes.push(shape)
      shape.props = describe(props, shapes, { path: inside })
    }

    switch (type.type) {
      case 'TSArrayType': {
        const item = show(type.elementType, source, `${path}[]`, shapes)
        return /[ |]/.test(item) && !item.startsWith('(') ? `(${item})[]` : `${item}[]`
      }
      case 'TSParenthesizedType':
        return `(${show(type.typeAnnotation, source, path, shapes)})`
      case 'TSUnionType':
        return type.types.map((part) => show(part, source, path, shapes)).join(' | ')
      case 'TSTypeLiteral':
        addShape(path, '', membersOf(type, source).props, `${path}.`)
        return 'object'
      case 'TSTypeReference': {
        // `Record<string, Tone>`: no prop is written that way yet.
        if (type.typeArguments) return cannotRead(source, type)
        const name = textOf(source, type.typeName).replace('React.', '')
        const found = find(name, source)
        if (found && !shapes.some((shape) => shape.name === name)) {
          addShape(name, docOf(found.source, found.statement), membersOfDeclared(found).props, '')
        }
        return name
      }
      case 'TSIndexedAccessType': {
        // The child of a Tooltip is one element, typed by React Aria.
        if (textOf(source, type) === "React.ComponentProps<typeof Focusable>['children']")
          return 'ReactElement'
        const prop = propAt(type, source)
        return show(prop.type, prop.source, path, shapes)
      }
      default:
        if (!AS_WRITTEN.has(type.type)) return cannotRead(source, type)
        return textOf(source, type).replaceAll('React.', '').replaceAll(/\s+/g, ' ')
    }
  }

  const describe: TypeReader['describe'] = (props, shapes, { defaults, path = '' } = {}) =>
    [...props].map(([name, { source, node, type, optional }]) => ({
      name,
      type: show(type, source, path + name, shapes),
      required: !optional && !defaults?.has(name),
      default: defaults?.get(name),
      description: docOf(source, node),
    }))

  return { membersOf, describe }
}
