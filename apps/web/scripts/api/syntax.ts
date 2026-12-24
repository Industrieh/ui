/** Reads a TypeScript file with the parser that comes with Vite: its syntax, not its types. */
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

import { type ESTree, type ParseResult, parseSync } from 'vite'

export type Statement = ESTree.Program['body'][number]

export interface Source {
  /** The name of the file, without its extension. */
  name: string
  code: string
  statements: Statement[]
  comments: ParseResult['comments']
}

export function readSource(path: string): Source {
  const code = readFileSync(path, 'utf8')
  const { program, comments, errors } = parseSync(path, code)
  if (errors[0]) throw new Error(`${path}: ${errors[0].message}`)
  return { name: basename(path).replace(/\.tsx?$/, ''), code, statements: program.body, comments }
}

/** A piece of the file, as it is written. */
export const textOf = ({ code }: Source, { start, end }: ESTree.Span): string =>
  code.slice(start, end)

/** The JSDoc right above a piece of the file, on one line. */
export function docOf({ code, comments }: Source, { start }: ESTree.Span): string {
  const comment = comments.findLast((c) => c.end <= start)
  // With something in between, the comment is about that.
  if (!comment?.value.startsWith('*') || code.slice(comment.end, start).trim()) return ''
  return comment.value
    .slice(1)
    .split('\n')
    .map((line) => line.replace(/^\s*\*? ?/, '').trim())
    .join(' ')
    .trim()
}

/** Stops everything: better than a table of props with a hole in it. */
export function cannotRead(source: Source, node: ESTree.Span): never {
  throw new Error(`${source.name}: the scripts of the site cannot read \`${textOf(source, node)}\``)
}
