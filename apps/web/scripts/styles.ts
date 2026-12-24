/** Builds the styles again when one of them changes, then loads the page again. */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

import type { Plugin } from 'vite'

const PACKAGE = join(import.meta.dirname, '../../../packages/ui-styles')
/** What its `dist/` is built from. */
const SOURCES = ['src', 'scripts', 'tokens.json', 'accents.json'].map((name) => join(PACKAGE, name))

export function stylesPlugin(): Plugin {
  return {
    name: 'industrieh-styles',
    configureServer({ watcher, environments: { client } }) {
      watcher.add(SOURCES)
      watcher.on('all', (_, file) => {
        if (!SOURCES.some((source) => file.startsWith(source))) return
        spawnSync('bun', ['run', 'build'], { cwd: PACKAGE, stdio: 'inherit' })
        client.moduleGraph.invalidateAll()
        client.hot.send({ type: 'full-reload' })
      })
    },
  }
}
