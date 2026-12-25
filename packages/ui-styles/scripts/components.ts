/** The style of the components, as `src/` holds it: a file each, in the order of `components.css`. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const SRC = join(import.meta.dirname, '../src')

/** The files that `components.css` imports, in order: `./components/button.css`. */
export function componentFiles(): string[] {
  const list = readFileSync(join(SRC, 'components.css'), 'utf8')
  return [...list.matchAll(/^@import "(.+)";$/gm)].flatMap(([, file]) => file ?? [])
}

/** The style of every component, in one sheet. */
export const componentsCss = (): string =>
  componentFiles()
    .map((file) => readFileSync(join(SRC, file), 'utf8'))
    .join('\n')

export interface CssRule {
  /** The `@media` and the `@container` around it, from the outside in. */
  conditions: string[]
  selector: string
  declarations: [property: string, value: string][]
}

/** The rules of a style sheet, in order. For what the checks read: no string may hold a brace. */
export function readRules(css: string): CssRule[] {
  const rules: CssRule[] = []
  const open: string[] = []
  let text = ''
  for (const char of css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')) {
    if (char === '{') {
      open.push(text.trim())
      text = ''
    } else if (char === '}') {
      const selector = open.pop() ?? ''
      if (text.trim()) {
        rules.push({ conditions: [...open], selector, declarations: readDeclarations(text) })
      }
      text = ''
    } else if (char === ';' && open.length === 0) {
      // An `@import`, or anything else that has no block.
      text = ''
    } else {
      text += char
    }
  }
  return rules
}

const readDeclarations = (text: string): CssRule['declarations'] =>
  text.split(';').flatMap((declaration): CssRule['declarations'] => {
    const colon = declaration.indexOf(':')
    if (colon < 0) return []
    return [[declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()]]
  })
