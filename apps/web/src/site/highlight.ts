import { generate, parse, type ParseOptions, type TokenType } from 'sugar-high/core'
import * as css from 'sugar-high/lang/css'
import * as html from 'sugar-high/lang/html'
import * as shell from 'sugar-high/lang/shell'
import * as typescript from 'sugar-high/lang/typescript'

const LANGUAGES = {
  css,
  // Its types name an older shape of the same options.
  html: html as ParseOptions,
  shell,
  typescript,
}

export type Language = keyof typeof LANGUAGES

export interface Word {
  text: string
  /** Its color, as a Tailwind class. Without one, it takes the color of the text. */
  color?: string | undefined
}

const COLORS: Partial<Record<TokenType, string>> = {
  keyword: 'text-code-keyword',
  string: 'text-code-string',
  class: 'text-code-name',
  entity: 'text-code-name',
  property: 'text-code-property',
  comment: 'text-muted',
  sign: 'text-muted',
}

/** The color of a word, from its kind and, where the kind is not enough, from the word before. */
function colorOf(language: Language, type: TokenType, text: string, before?: string) {
  // A command reads as one sentence: only the program, its first word, stands out.
  if (language === 'shell') return before === undefined ? COLORS.keyword : undefined
  // `@import` comes as a sign, then a plain word.
  if (language === 'css' && (text === '@' || before === '@')) return COLORS.keyword
  return COLORS[type]
}

/** The lines of a code, cut into words with their color. Put together, they give the code back. */
export function highlight(code: string, language: Language): Word[][] {
  return generate(parse(code, LANGUAGES[language])).map((line) => {
    const words = line.children.map((token) => ({
      type: token.tokenType,
      text: token.children.map((c) => c.value).join(''),
    }))
    return words.map(({ type, text }, i) => ({
      text,
      color: colorOf(language, type, text, words[i - 1]?.text),
    }))
  })
}

/** The language of a file, from its name. TypeScript when it does not say. */
export function languageOf(file: unknown): Language {
  const extension = typeof file === 'string' ? file.split('.').at(-1) : ''
  return extension === 'css' || extension === 'html' ? extension : 'typescript'
}
