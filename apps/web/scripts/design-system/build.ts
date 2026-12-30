/**
 * Builds the design system of claude.ai from this repository, in `.design-system/project/`.
 *
 * The design system on claude.ai is a copy, read by Claude to draw mockups. Everything in it comes
 * from here: the tokens, the guidelines, the logo, and every component with its page and its
 * examples, running. The steps to send it there are in `docs/design-system.md`.
 *
 *   bun run design-system           builds the files, and says what is left to do
 *   bun run design-system --synced  records that claude.ai now shows this state
 *   bun run design-system --status  says whether claude.ai is behind, without building
 *
 * It ends with an error when something is left to do.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join, relative } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { build as viteBuild } from 'vite'

import accents from '../../../../packages/ui-styles/accents.json'
import tokens from '../../../../packages/ui-styles/tokens.json'
import type { ComponentDoc } from '../../src/site/api'
import { readApi } from '../api'
import { readPages } from './pages'
import { PROJECT, ROOT, WEB, WORK, write } from './paths'
import { type PictureGroup, readPictures, UPLOADS } from './pictures'
import { previewOf } from './preview'
import { INPUTS, isBehind, recordSync } from './record'
import { classicScript, importOf, NAMESPACE, REACT } from './scripts'
import { brandBook, componentReadme, PICTURE_NOTES, repositoryDoc } from './texts'

/** The index as claude.ai has it: some of what it holds is only there. */
const LIVE_INDEX = join(WORK, 'live/design-system.json')

/** Where the files come from. */
interface Origin {
  /** The one of the branch. After the merge, a squash, it is only on the page of the pull request. */
  commit: string
  /** Some of the inputs changed since. */
  dirty: boolean
}

const git = (...args: string[]) =>
  Bun.spawnSync(['git', ...args], { cwd: ROOT })
    .stdout.toString()
    .trim()

const currentCommit = () => git('rev-parse', '--short', 'HEAD')

/** The styles and the types come from the `dist` of the packages, which could be the one of last week. */
function buildPackages(): void {
  const { success, stderr } = Bun.spawnSync(['bun', 'run', 'build'], { cwd: ROOT })
  if (!success) throw new Error(`The packages do not build:\n${stderr}`)
}

/** The tokens as they are, then the accents, then where they come from. */
function writeTokens({ commit }: Origin, components: ComponentDoc[]): void {
  const accentTokens = Object.entries(accents).flatMap(([accent, { usage, dark, light }]) =>
    (Object.keys(dark) as (keyof typeof dark)[]).map((token) => ({
      name: `${accent}-${token}`,
      value: { dark: dark[token], light: light[token] },
      usage: `Accent ${accent}, replaces \`${token}\` in an app that takes it. ${usage}`,
    })),
  )
  const meta = {
    source: 'github',
    repo: 'Industrieh/ui',
    ref: commit,
    package: 'packages/ui-styles',
    paths: {
      tokens: ['packages/ui-styles/tokens.json', 'packages/ui-styles/accents.json'],
      fonts: ['packages/ui-styles/fonts'],
      assets: ['brand'],
      docs: ['docs/guidelines.md', 'docs/method.md', 'apps/web/src/docs.ts'],
    },
    components: Object.fromEntries(components.map(({ name, path }) => [name, path])),
    synced: new Date().toISOString().slice(0, 10),
  }
  const color = { ...tokens.color, tokens: [...tokens.color.tokens, ...accentTokens] }
  write('tokens.json', `${JSON.stringify({ ...tokens, color, meta }, null, 1)}\n`)

  const fonts = join(ROOT, 'packages/ui-styles/fonts')
  for (const font of readdirSync(fonts).filter((name) => name.endsWith('.woff2')))
    write(`fonts/${font}`, readFileSync(join(fonts, font)))
}

/** React, in the version of the site. */
async function writeLibraries() {
  write(
    'components/lib/react.js',
    await classicScript(`import * as React from 'react'
import * as ReactJSX from 'react/jsx-runtime'
Object.assign(window, { React, ReactJSX })
`),
  )
  write(
    'components/lib/react-dom.js',
    await classicScript(
      `import * as DOM from 'react-dom'
import * as Client from 'react-dom/client'
window.ReactDOM = { ...DOM, ...Client }
`,
      { react: 'React' },
    ),
  )

  const { version } = JSON.parse(
    readFileSync(join(WEB, 'node_modules/react/package.json'), 'utf8'),
  ) as { version: string }
  return [
    { name: 'react', version, global: 'React', file: 'components/lib/react.js' },
    { name: 'react-dom', version, global: 'ReactDOM', file: 'components/lib/react-dom.js' },
  ]
}

/** What an app imports: `ui-react`, `ui-react/desktop`. */
const ENTRIES = ['ui-react', 'ui-react/desktop', 'ui-react/docs', 'ui-charts']

/** The types of an entry, as an app gets them. */
function typesOf(entry: string): string {
  const [folder = '', file = 'index'] = entry.split('/')
  return readFileSync(join(ROOT, 'packages', folder, 'dist', `${file}.d.ts`), 'utf8')
}

/** Every component in one script, with its style and its types. */
async function writeBundle(components: ComponentDoc[]): Promise<void> {
  const src = join(ROOT, 'packages/ui-react/src')
  const code = await classicScript(
    `import * as Web from ${importOf(join(src, 'index.ts'))}
import * as Desktop from ${importOf(join(src, 'desktop.ts'))}
import * as Docs from ${importOf(join(src, 'docs.ts'))}
import * as Charts from ${importOf(join(ROOT, 'packages/ui-charts/src/index.ts'))}
window.${NAMESPACE} = { ...Web, ...Desktop, ...Docs, ...Charts }
`,
    REACT,
    // The charts take these from `ui-react`: the same files, not the ones of its last build.
    {
      '@industrieh/ui-react': join(src, 'index.ts'),
      '@industrieh/ui-react/kit': join(src, 'kit.ts'),
    },
  )
  // claude.ai reads the first line: what is in the bundle.
  const header = {
    format: 4,
    namespace: NAMESPACE,
    components: components.map(({ name }) => ({ name })),
  }
  write('components/bundle.js', `/* @ds-bundle: ${JSON.stringify(header)} */\n${code}`)
  write('components/bundle.css', await bundleCss())

  const [first = '', ...others] = ENTRIES
  const types = others.map(
    (entry) => `// From @industrieh/${entry}\n${typesOf(entry).replace(/^import .*\n/gm, '')}`,
  )
  write('components/index.d.ts', [typesOf(first), ...types].join('\n'))
}

/** One stylesheet, with the fonts inside: it works wherever it is loaded from. */
async function bundleCss(): Promise<string> {
  const outDir = join(WORK, 'css')
  await viteBuild({
    root: WEB,
    configFile: false,
    logLevel: 'error',
    plugins: [tailwindcss()],
    build: {
      outDir,
      emptyOutDir: true,
      assetsInlineLimit: 1_000_000,
      rolldownOptions: { input: join(WEB, 'scripts/design-system/bundle.css') },
    },
  })
  const file = readdirSync(join(outDir, 'assets')).find((name) => name.endsWith('.css'))
  if (!file) throw new Error('Vite built no stylesheet')
  return readFileSync(join(outDir, 'assets', file), 'utf8')
}

/** The index of the design system, from the one of claude.ai. */
function writeIndex(
  { commit, dirty }: Origin,
  libraries: Awaited<ReturnType<typeof writeLibraries>>,
  pictures: PictureGroup[],
): void {
  const { editing: _, source: __, ...live } = JSON.parse(readFileSync(LIVE_INDEX, 'utf8'))
  const index = {
    ...live,
    namespace: NAMESPACE,
    libraries,
    groups: pictures.map(({ name }) => name),
    assetGroups: Object.fromEntries(pictures.map((group) => [group.name, group])),
    lastChange: {
      by: live.lastChange?.by ?? 'Claude',
      at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      via: `GitHub · Industrieh/ui@${commit}`,
      note: `Built from the repository at ${commit}${dirty ? ', with changes not committed yet' : ''}.`,
    },
  }
  write('design-system.json', `${JSON.stringify(index, null, 1)}\n`)
}

/** Builds everything, and gives what is left to do, if anything. */
async function build(): Promise<string | undefined> {
  const origin = {
    commit: currentCommit(),
    dirty: git('status', '--porcelain', '--', ...INPUTS) !== '',
  }
  buildPackages()
  rmSync(PROJECT, { recursive: true, force: true })
  mkdirSync(PROJECT, { recursive: true })

  // In the order of the site.
  const pages = readPages()
  const api = readApi()
  const cards = pages.flatMap((page) =>
    page.files
      .flatMap((file) => api.filter((component) => component.file === file))
      .map((component) => ({ component, page })),
  )
  const components = cards.map(({ component }) => component)

  writeTokens(origin, components)
  write('README.md', brandBook(origin.commit))
  write('method.md', repositoryDoc('docs/method.md'))
  const libraries = await writeLibraries()
  await writeBundle(components)
  await Promise.all(
    cards.map(async ({ component, page }) => {
      const folder = `components/${component.name}`
      write(`${folder}/README.md`, componentReadme(component, page, pages))
      write(`${folder}/preview.html`, await previewOf(component, page))
    }),
  )
  // The cover, above the guidelines.
  cpSync(
    join(WEB, 'scripts/design-system/cover.html'),
    join(PROJECT, 'components/Cover/preview.html'),
  )
  for (const [group, note] of Object.entries(PICTURE_NOTES))
    write(`assets/${group}/README.md`, note)

  if (!existsSync(LIVE_INDEX))
    return `Read project/design-system.json of the design system on claude.ai into ${relative(ROOT, LIVE_INDEX)}, then run this again.`
  const { groups, missing } = readPictures()
  writeIndex(origin, libraries, groups)

  console.log(
    `Built in ${relative(ROOT, PROJECT)}: ${components.length} components, from ${origin.commit}${origin.dirty ? ' and changes not committed yet' : ''}.`,
  )
  if (missing.length > 0)
    return `Upload these to the design system, record them in ${relative(ROOT, UPLOADS)} ({ "<file>": { "blob", "size", "type", "sha" } }), then run this again:\n${missing.map((file) => `  ${file}`).join('\n')}`
  return undefined
}

async function run(args: string[]): Promise<void> {
  if (args.includes('--status')) {
    const behind = isBehind()
    console.log(behind ? 'claude.ai is behind this repository.' : 'claude.ai is up to date.')
    if (behind) process.exitCode = 1
    return
  }
  if (args.includes('--synced')) {
    const { inputs, commit } = recordSync(currentCommit())
    console.log(`Recorded: claude.ai shows ${inputs}, built from ${commit}.`)
    return
  }
  const left = await build()
  if (left) {
    console.error(left)
    process.exitCode = 1
  }
}

await run(process.argv.slice(2))
