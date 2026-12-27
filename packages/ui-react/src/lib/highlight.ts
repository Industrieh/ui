import { generate, parse, type ParseOptions, type TokenType } from 'sugar-high/core'
import * as css from 'sugar-high/lang/css'
import * as html from 'sugar-high/lang/html'
import * as json from 'sugar-high/lang/json'
import * as typescript from 'sugar-high/lang/typescript'

/** What a code is written in. `typescript` reads JavaScript and JSX too, `html` reads XML and SVG. */
export type CodeLanguage = 'css' | 'html' | 'json' | 'shell' | 'text' | 'typescript'

/** What a word is, when it has a color of its own. */
export type CodeKind = 'keyword' | 'string' | 'name' | 'property' | 'comment'

export interface CodeWord {
  text: string
  kind?: CodeKind | undefined
}

const PARSED = {
  css,
  // Its types name an older shape of the same options.
  html: html as ParseOptions,
  json,
  typescript,
}

const KINDS: Partial<Record<TokenType, CodeKind>> = {
  keyword: 'keyword',
  string: 'string',
  class: 'name',
  entity: 'name',
  property: 'property',
  comment: 'comment',
  sign: 'comment',
}

/** The lines of a code, cut into words of one kind. Put together, they give the code back. */
export function highlight(code: string, language: CodeLanguage): CodeWord[][] {
  if (language === 'text') return code.split('\n').map((text) => [{ text }])
  if (language === 'shell') return commands(code)
  return generate(parse(code, PARSED[language])).map((line) => {
    const words = line.children.map((token) => ({
      type: token.tokenType,
      text: token.children.map((child) => child.value).join(''),
    }))
    return words.map(({ type, text }, i) => ({
      text,
      // `@import` comes as a sign, then a plain word.
      kind:
        language === 'css' && (text === '@' || words[i - 1]?.text === '@')
          ? 'keyword'
          : KINDS[type],
    }))
  })
}

/** `PORT=3000 bun run dev`: what a program is given comes before it. */
const isProgram = (word: string): boolean => /\S/.test(word) && !/^\w+=/.test(word)

/** A command reads as one sentence: only the program, its first word, stands out. */
function commands(code: string): CodeWord[][] {
  const lines = code.split('\n')
  return lines.map((line, i) => {
    // After a `\`, the line is still the command above.
    const goesOn = lines[i - 1]?.endsWith('\\')
    if (!goesOn && line.trimStart().startsWith('#')) return [{ text: line, kind: 'comment' }]
    const words = line.split(/(\s+)/).filter(Boolean)
    const program = goesOn ? -1 : words.findIndex(isProgram)
    return words.map((text, at) => (at === program ? { text, kind: 'keyword' } : { text }))
  })
}

const EXTENSIONS: Record<string, CodeLanguage> = {
  css: 'css',
  htm: 'html',
  html: 'html',
  svg: 'html',
  xml: 'html',
  json: 'json',
  jsonc: 'json',
  bash: 'shell',
  sh: 'shell',
  zsh: 'shell',
  cjs: 'typescript',
  cts: 'typescript',
  js: 'typescript',
  jsx: 'typescript',
  mjs: 'typescript',
  mts: 'typescript',
  ts: 'typescript',
  tsx: 'typescript',
}

/** The language of a file, from its name: plain text when it is none of ours. */
export function languageOf(title: unknown): CodeLanguage {
  const extension = typeof title === 'string' ? /\.(\w+)$/.exec(title)?.[1] : undefined
  // A sentence, or nothing at all, does not say.
  if (!extension) return 'typescript'
  return EXTENSIONS[extension.toLowerCase()] ?? 'text'
}
