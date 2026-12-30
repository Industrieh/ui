/**
 * The scripts of the previews. A preview is a page without modules: its scripts are classic ones, and
 * React and the components are globals, loaded once.
 */
import { join } from 'node:path'

import type { BunPlugin } from 'bun'

import { WEB } from './paths'

/** What a script imports, and the global that holds it. */
type Globals = Record<string, string>

/** The global of the components. */
export const NAMESPACE = 'Industrieh'

export const REACT: Globals = {
  react: 'React',
  'react/jsx-runtime': 'ReactJSX',
  'react/jsx-dev-runtime': 'ReactJSX',
  'react-dom': 'ReactDOM',
  'react-dom/client': 'ReactDOM',
}

export const COMPONENTS: Globals = {
  '@industrieh/ui-react': NAMESPACE,
  '@industrieh/ui-react/desktop': NAMESPACE,
  '@industrieh/ui-react/docs': NAMESPACE,
  '@industrieh/ui-charts': NAMESPACE,
}

/** Reads these imports in `window`, instead of putting a copy of them in the script. */
function fromWindow(globals: Globals): BunPlugin {
  const names = Object.keys(globals).map((name) => name.replace(/[/.]/g, '\\$&'))
  return {
    name: 'globals',
    setup(build) {
      if (names.length === 0) return
      build.onResolve({ filter: new RegExp(`^(${names.join('|')})$`) }, ({ path }) => ({
        path,
        namespace: 'global',
      }))
      build.onLoad({ filter: /.*/, namespace: 'global' }, ({ path }) => ({
        contents: `module.exports = window.${globals[path]}`,
        loader: 'js',
      }))
    },
  }
}

/** Reads these imports in the sources of the repository. */
function fromFiles(files: Record<string, string>): BunPlugin {
  return {
    name: 'files',
    setup(build) {
      build.onResolve({ filter: /^@industrieh\// }, ({ path }) =>
        files[path] === undefined ? undefined : { path: files[path] },
      )
    },
  }
}

/**
 * A file to import in a source given to `classicScript`, quoted. With forward slashes: on Windows,
 * the `\u` of `C:\Users\...\ui` would be read as an escape, and the source would not compile.
 */
export const importOf = (path: string): string => JSON.stringify(path.replaceAll('\\', '/'))

/** Compiles a source into one script, that can be written inside a `<script>`. */
export async function classicScript(
  source: string,
  globals: Globals = {},
  files: Record<string, string> = {},
): Promise<string> {
  // Only in memory, as a file of the site: it imports the packages that the site has.
  const entry = join(WEB, 'entry.tsx')
  const result = await Bun.build({
    entrypoints: [entry],
    files: { [entry]: source },
    format: 'iife',
    minify: true,
    target: 'browser',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [fromWindow(globals), fromFiles(files)],
  })
  const [output] = result.outputs
  if (!result.success || !output) throw new AggregateError(result.logs, `Cannot build:\n${source}`)
  const code = await output.text()
  // `</script` and `<!--` would end or change the element that holds the script.
  return code.replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--')
}
