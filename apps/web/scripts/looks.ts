/**
 * The styles of the themes that a visitor of the site can wear. An app imports one theme, for good:
 * here they are all in the style sheet, and `data-look` on `<html>` says which one is on.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { Plugin } from 'vite'

import { lookCss, readTheme, VARIABLES } from '../src/theme/values'

const THEMES = join(import.meta.dirname, '../../../packages/ui-styles/themes')
const ID = 'virtual:looks.css'

/** Every theme, by its id: `glass` for `glass.css`. */
export function readLooks(): string {
  const themes = readdirSync(THEMES).map((file) =>
    lookCss(file.replace(/\.css$/, ''), readTheme(readFileSync(join(THEMES, file), 'utf8')).values),
  )
  // Written too, for a sample of the default theme in a page that wears another one.
  const base = Object.fromEntries(VARIABLES.map(({ name, value }) => [name, value]))
  return [lookCss('default', base), ...themes].join('\n')
}

export function looksPlugin(): Plugin {
  return {
    name: 'industrieh-looks',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return
      for (const file of readdirSync(THEMES)) this.addWatchFile(join(THEMES, file))
      return readLooks()
    },
  }
}
