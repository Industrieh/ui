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
 */
import { createHash } from 'node:crypto'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { BunPlugin } from 'bun'

import type { ComponentDoc } from '../src/site/api'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const WEB = join(ROOT, 'apps/web')
const OUT = join(ROOT, '.design-system')
const PROJECT = join(OUT, 'project')
const RECORD = join(ROOT, 'docs/design-system.json')
const SITE = 'https://industrieh.github.io/ui/'
const REPO = 'https://github.com/Industrieh/ui'
const NAMESPACE = 'Industrieh'

/** Everything the design system is made from. A change to one of them puts claude.ai behind. */
const INPUTS = [
  'packages/ui-styles/tokens.json',
  'packages/ui-styles/accents.json',
  'packages/ui-styles/src',
  'packages/ui-styles/fonts',
  'packages/ui-react/src',
  'packages/ui-react/package.json',
  'apps/web/src/examples',
  'apps/web/src/docs.ts',
  'apps/web/src/catalog.ts',
  'apps/web/scripts/design-system.ts',
  'apps/web/scripts/design-system.css',
  'docs/guidelines.md',
  'docs/method.md',
  'brand',
]

const files = (path: string): string[] => {
  const full = join(ROOT, path)
  if (!existsSync(full)) return []
  if (statSync(full).isFile()) return [path]
  return readdirSync(full, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(ROOT, join(d.parentPath, d.name)))
}

/** One hash for all the inputs: the same files give the same hash. */
export function fingerprint(): string {
  const hash = createHash('sha256')
  for (const file of INPUTS.flatMap(files).toSorted()) {
    hash.update(`${file}\0`)
    hash.update(readFileSync(join(ROOT, file)))
  }
  return hash.digest('hex').slice(0, 16)
}

interface Record {
  /** The fingerprint of the inputs that claude.ai shows. */
  inputs: string
  /** The commit they were built from. */
  commit: string
  at: string
}

/** Whether claude.ai shows the inputs as they are now. */
export function behind(): boolean {
  if (!existsSync(RECORD)) return true
  const record = JSON.parse(readFileSync(RECORD, 'utf8')) as Record
  return record.inputs !== fingerprint()
}

const git = (...args: string[]) =>
  Bun.spawnSync(['git', ...args], { cwd: ROOT })
    .stdout.toString()
    .trim()

const write = (path: string, content: string | Uint8Array) => {
  const full = join(PROJECT, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
}

// ---------------------------------------------------------------------------------------------
// Scripts: React, the components and each preview, as classic scripts that share globals.

/** `react` → `window.React`, and so on: the previews load each library once. */
function globals(map: { [path: string]: string }): BunPlugin {
  const filter = new RegExp(
    `^(${Object.keys(map)
      .map((k) => k.replace(/[/.]/g, '\\$&'))
      .join('|')})$`,
  )
  return {
    name: 'globals',
    setup(build) {
      build.onResolve({ filter }, (args) => ({ path: args.path, namespace: 'global' }))
      build.onLoad({ filter: /.*/, namespace: 'global' }, (args) => ({
        contents: `module.exports = window.${map[args.path]}`,
        loader: 'js',
      }))
    },
  }
}

const REACT = {
  react: 'React',
  'react/jsx-runtime': 'ReactJSX',
  'react/jsx-dev-runtime': 'ReactJSX',
  'react-dom': 'ReactDOM',
  'react-dom/client': 'ReactDOM',
}

/** One classic script. It must not end the `<script>` that holds it. */
async function script(entry: string, plugins: BunPlugin[], name = 'entry.tsx'): Promise<string> {
  const dir = join(OUT, 'entries')
  mkdirSync(dir, { recursive: true })
  const path = join(dir, name)
  writeFileSync(path, entry)
  const result = await Bun.build({
    entrypoints: [path],
    format: 'iife',
    minify: true,
    target: 'browser',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins,
  })
  if (!result.success) throw new AggregateError(result.logs, `Cannot build ${name}`)
  const code = await result.outputs[0]!.text()
  // `</script` and `<!--` would end or change the element that holds the script.
  return code.replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--')
}

// ---------------------------------------------------------------------------------------------
// The texts: what the site says, written as markdown.

interface Example {
  file: string
  name: string
  code: string
  title?: string
  note?: string
}

interface Entry {
  id: string
  name: string
  use: string
  files: string[]
  desktop?: boolean
  main: Example
  more: Example[]
  doc: {
    about: string[]
    use: string[]
    instead?: [string, string][]
    keys?: [string[], string][]
    accessibility: string[]
    related: string[]
  }
}

/** Relative links of a doc of this repository, as links to GitHub. */
function absolute(text: string, from: string): string {
  return text.replace(/\]\((?!https?:|#)([^)]+)\)/g, (_, link: string) => {
    const [path, hash] = link.split('#')
    const target = relative(ROOT, join(ROOT, dirname(from), path!))
    return `](${REPO}/blob/main/${target}${hash ? `#${hash}` : ''})`
  })
}

const pascal = (name: string) =>
  name
    .replace(/(^|[^A-Za-z0-9])([a-z])/g, (_, __, c: string) => c.toUpperCase())
    .replace(/[^A-Za-z0-9]/g, '')

/** Text that stays in one cell of a markdown table. */
const cell = (text: string) => text.replaceAll('|', '\\|').replaceAll('\n', ' ')

/** A table of props. */
const props = (list: ComponentDoc['props']) => [
  '| Prop | Type | Default | What it does |',
  '| --- | --- | --- | --- |',
  ...list.map(
    (p) =>
      `| \`${p.name}\`${p.required ? ' (required)' : ''} | \`${cell(p.type)}\` | ${p.default ? `\`${cell(p.default)}\`` : ''} | ${cell(p.description)} |`,
  ),
]

function readme(component: ComponentDoc, entry: Entry, pages: Map<string, Entry>): string {
  const { doc } = entry
  const lines = [
    component.description,
    '',
    `On the site, with every example and its code: [${entry.name}](${SITE}#/components/${entry.id}).`,
    '',
    '```tsx',
    `import { ${component.name} } from '${component.from}'`,
    '```',
    '',
    ...(entry.files.length > 1
      ? [
          `It is described with ${entry.files
            .filter((f) => f !== component.file)
            .map((f) => `\`${pascal(f)}\``)
            .join(', ')} on the page "${entry.name}".`,
          '',
        ]
      : []),
    '## About',
    '',
    ...doc.about.flatMap((p) => [p, '']),
    '## When to use it',
    '',
    ...doc.use.map((u) => `- ${u}`),
    '',
    ...(doc.instead?.length
      ? [
          '## Use something else for',
          '',
          ...doc.instead.map(([need, id]) => `- ${need}: ${pages.get(id)?.name ?? id}`),
          '',
        ]
      : []),
    ...(component.props.length ? ['## Props', '', ...props(component.props), ''] : []),
    ...(component.attributes.length
      ? [`Every attribute of \`<${component.attributes.join('>`, `<')}>\` goes through too.`, '']
      : []),
    ...component.shapes.flatMap((s) => [
      `### ${s.name}`,
      '',
      ...(s.description ? [s.description, ''] : []),
      ...props(s.props),
      '',
    ]),
    ...(doc.keys?.length
      ? [
          '## Keyboard',
          '',
          ...doc.keys.map(([keys, does]) => `- ${keys.map((k) => `\`${k}\``).join(' ')}: ${does}`),
          '',
        ]
      : []),
    '## Accessibility and tips',
    '',
    ...doc.accessibility.map((a) => `- ${a}`),
    '',
    ...(entry.more.length
      ? ['## Examples', '', ...entry.more.map((e) => `- **${e.title}**: ${e.note ?? ''}`), '']
      : []),
  ]
  return `${lines.join('\n').trim()}\n`
}

/** The examples of a page that show this component, the main one first. */
function examplesOf(component: ComponentDoc, entry: Entry): Example[] {
  const all = [{ ...entry.main, title: entry.name }, ...entry.more]
  const showing = all.filter((e) => new RegExp(`<${component.name}[\\s/>]`).test(e.code))
  return showing.length ? showing : [all[0]!]
}

// ---------------------------------------------------------------------------------------------

async function loadCatalog(): Promise<Entry[]> {
  const { createServer } = await import('vite')
  const server = await createServer({
    root: WEB,
    configFile: join(WEB, 'vite.config.ts'),
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })
  try {
    const { entries } = (await server.ssrLoadModule('/src/catalog.ts')) as { entries: Entry[] }
    return entries
  } finally {
    await server.close()
  }
}

/** The groups of the overview, by page. */
function groupsByPage(): Map<string, string> {
  const source = readFileSync(join(WEB, 'src/catalog.ts'), 'utf8')
  const map = new Map<string, string>()
  let group = ''
  for (const line of source.split('\n')) {
    const title = /^\s+title: '([^']+)',$/.exec(line)
    if (title) group = title[1]!
    const id = /^\s+(?:\{ )?id: '([^']+)'/.exec(line)
    if (id) map.set(id[1]!, group)
  }
  return map
}

async function css(): Promise<string> {
  const { build } = await import('vite')
  const tailwindcss = (await import('@tailwindcss/vite')).default
  const out = join(OUT, 'css')
  await build({
    root: WEB,
    configFile: false,
    logLevel: 'error',
    plugins: [tailwindcss()],
    build: {
      outDir: out,
      emptyOutDir: true,
      // The fonts go inside: the stylesheet works wherever it is loaded from.
      assetsInlineLimit: 1_000_000,
      rolldownOptions: { input: join(WEB, 'scripts/design-system.css') },
    },
  })
  const file = readdirSync(join(out, 'assets')).find((f) => f.endsWith('.css'))!
  return readFileSync(join(out, 'assets', file), 'utf8')
}

interface Upload {
  blob: string
  size: number
  type: string
}

/** The pictures of `brand/`, by group of the design system. */
const ASSETS: { group: string; tile: string; files: string[] }[] = [
  {
    group: 'Logo',
    tile: 'l',
    files: readdirSync(join(ROOT, 'brand/logo'))
      .filter((f) => f.endsWith('.svg'))
      .toSorted()
      .map((f) => `brand/logo/${f}`),
  },
  {
    group: 'Icons',
    tile: 'm',
    files: [
      'brand/favicon.svg',
      ...readdirSync(join(ROOT, 'brand'))
        .filter((f) => f.endsWith('.png'))
        .toSorted(
          (a, b) =>
            (Number(/\d+/.exec(a)?.[0] ?? 0) || 999) - (Number(/\d+/.exec(b)?.[0] ?? 0) || 999),
        )
        .map((f) => `brand/${f}`),
    ],
  },
]

const TYPES: { [ext: string]: string } = { svg: 'image/svg+xml', png: 'image/png' }

async function main() {
  const args = process.argv.slice(2)

  if (args.includes('--status')) {
    console.log(behind() ? 'claude.ai is behind this repository.' : 'claude.ai is up to date.')
    process.exit(behind() ? 1 : 0)
  }

  if (args.includes('--synced')) {
    const record: Record = {
      inputs: fingerprint(),
      commit: git('rev-parse', '--short', 'HEAD'),
      at: new Date().toISOString().slice(0, 10),
    }
    writeFileSync(RECORD, `${JSON.stringify(record, null, 2)}\n`)
    console.log(`Recorded: claude.ai shows ${record.inputs}, built from ${record.commit}.`)
    return
  }

  const commit = git('rev-parse', '--short', 'HEAD')
  const dirty = git('status', '--porcelain', '--', ...INPUTS) !== ''
  rmSync(PROJECT, { recursive: true, force: true })
  mkdirSync(PROJECT, { recursive: true })

  const { readApi } = await import('./api')
  const api = readApi()
  const entries = await loadCatalog()
  const pages = new Map(entries.map((e) => [e.id, e]))
  const groups = groupsByPage()
  const pageOf = (file: string) => entries.find((e) => e.files.includes(file))!

  // Tokens: the same file, with the accents and where it comes from.
  const tokens = JSON.parse(readFileSync(join(ROOT, 'packages/ui-styles/tokens.json'), 'utf8'))
  const accents = JSON.parse(
    readFileSync(join(ROOT, 'packages/ui-styles/accents.json'), 'utf8'),
  ) as {
    [name: string]: {
      usage: string
      dark: { [token: string]: string }
      light: { [token: string]: string }
    }
  }
  for (const [name, accent] of Object.entries(accents))
    for (const token of Object.keys(accent.dark))
      tokens.color.tokens.push({
        name: `${name}-${token}`,
        value: { dark: accent.dark[token], light: accent.light[token] },
        usage: `Accent ${name}, replaces \`${token}\` in an app that takes it. ${accent.usage}`,
      })
  tokens.meta = {
    source: 'github',
    repo: 'Industrieh/ui',
    ref: `main@${commit}`,
    package: 'packages/ui-styles',
    paths: {
      tokens: ['packages/ui-styles/tokens.json', 'packages/ui-styles/accents.json'],
      fonts: ['packages/ui-styles/fonts'],
      assets: ['brand'],
      docs: ['docs/guidelines.md', 'docs/method.md', 'apps/web/src/docs.ts'],
    },
    components: Object.fromEntries(
      api.map((c) => [c.name, `packages/ui-react/src/components/${c.file}.tsx`]),
    ),
    synced: new Date().toISOString().slice(0, 10),
  }
  write('tokens.json', `${JSON.stringify(tokens, null, 1)}\n`)
  for (const font of readdirSync(join(ROOT, 'packages/ui-styles/fonts')).filter((f) =>
    f.endsWith('.woff2'),
  ))
    write(`fonts/${font}`, readFileSync(join(ROOT, 'packages/ui-styles/fonts', font)))

  // The brand book: the guidelines, then how to use it in code.
  const guidelines = readFileSync(join(ROOT, 'docs/guidelines.md'), 'utf8').replace(/^# .*\n+/, '')
  write(
    'README.md',
    `${absolute(guidelines, 'docs/guidelines.md').trim()}

## In code

The components are \`@industrieh/ui-react\`, on npm: [get started](${SITE}#/start). In an app every token is a CSS variable with the \`--ih-\` prefix, \`var(--ih-block)\`, or a Tailwind class, \`bg-block\`. Here, in mockups, the same tokens have no prefix: \`var(--block)\`.

An app takes one accent at most: violet, blue, teal, orchid or rose. Its four colors are the tokens \`<accent>-action\`, \`<accent>-action-hover\`, \`<accent>-on-action\` and \`<accent>-accent\`, which replace \`action\`, \`action-hover\`, \`on-action\` and \`accent\`.

## Where this comes from

This design system is built from [Industrieh/ui](${REPO}) at \`${commit}\`: tokens, guidelines, logo, and every component with its page and its examples, running. The repository is the source of truth: a change made here is lost at the next update. Change the repository instead.
`,
  )
  write('method.md', absolute(readFileSync(join(ROOT, 'docs/method.md'), 'utf8'), 'docs/method.md'))

  // Libraries: React, as the components need it.
  const version = JSON.parse(readFileSync(join(WEB, 'node_modules/react/package.json'), 'utf8'))
    .version as string
  const libraries = [
    { name: 'react', version, global: 'React', file: 'components/lib/react.js' },
    { name: 'react-dom', version, global: 'ReactDOM', file: 'components/lib/react-dom.js' },
  ]
  const resolveFrom = (name: string) => Bun.resolveSync(name, WEB)
  write(
    'components/lib/react.js',
    await script(
      `import * as React from '${resolveFrom('react')}'\nimport * as JSX from '${resolveFrom('react/jsx-runtime')}'\nwindow.React = React\nwindow.ReactJSX = JSX\n`,
      [],
      'react.ts',
    ),
  )
  write(
    'components/lib/react-dom.js',
    await script(
      `import * as DOM from '${resolveFrom('react-dom')}'\nimport * as Client from '${resolveFrom('react-dom/client')}'\nwindow.ReactDOM = { ...DOM, ...Client }\n`,
      [globals({ react: 'React' })],
      'react-dom.ts',
    ),
  )

  // The components, in the order of the site.
  const ordered = entries.flatMap((e) => e.files.flatMap((f) => api.filter((c) => c.file === f)))
  const header = {
    format: 4,
    namespace: NAMESPACE,
    components: ordered.map((c) => ({ name: c.name })),
  }
  const src = join(ROOT, 'packages/ui-react/src')
  write(
    'components/bundle.js',
    `/* @ds-bundle: ${JSON.stringify(header)} */\n${await script(
      `import * as Web from '${src}/index.ts'\nimport * as Desktop from '${src}/desktop.ts'\nwindow.${NAMESPACE} = { ...Web, ...Desktop }\n`,
      [globals(REACT)],
      'bundle.ts',
    )}`,
  )
  write('components/bundle.css', await css())
  const dts = join(ROOT, 'packages/ui-react/dist')
  write(
    'components/index.d.ts',
    `${readFileSync(join(dts, 'index.d.ts'), 'utf8')}\n// From @industrieh/ui-react/desktop\n${readFileSync(join(dts, 'desktop.d.ts'), 'utf8').replace(/^import .*\n/gm, '')}`,
  )

  // One card per component: its guidelines, and the examples of its page that show it.
  const card = async (component: ComponentDoc) => {
    const entry = pageOf(component.file)
    const examples = examplesOf(component, entry)
    const name = component.name
    write(`components/${name}/README.md`, readme(component, entry, pages))
    const code = await script(
      [
        `import { UiProvider } from '@industrieh/ui-react'`,
        ...examples.map((e, i) => `import E${i} from '${join(WEB, 'src/examples', e.file)}'`),
        `const h = React.createElement`,
        `const parts = [${examples.map((e, i) => `[${JSON.stringify(examples.length > 1 ? (e.title ?? '') : '')}, E${i}]`).join(', ')}]`,
        `ReactDOM.createRoot(document.getElementById('root')).render(`,
        `  h(UiProvider, { locale: 'en-GB' }, parts.map(([title, E], i) => h('section', { key: i, className: 'ds-example' }, title ? h('p', null, title) : null, h(E))))`,
        `)`,
      ].join('\n'),
      [
        globals({
          ...REACT,
          '@industrieh/ui-react': NAMESPACE,
          '@industrieh/ui-react/desktop': NAMESPACE,
        }),
      ],
      `${name}.tsx`,
    )
    const height = Math.min(1200, 160 * examples.length)
    write(
      `components/${name}/preview.html`,
      `<!-- @dsCard group="${groups.get(entry.id) ?? 'Other'}" height=${height} -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${name}</title>
<style>
body { margin: 0; background: var(--ih-ground) }
.ds-example { padding: 24px }
.ds-example + .ds-example { border-top: 1px solid var(--ih-line) }
.ds-example > p { margin: 0 0 12px; color: var(--ih-muted); font-size: 14px; font-weight: 500 }
</style>
</head>
<body class="ih-root">
<div id="root"></div>
<script>
${code}
</script>
</body>
</html>
`,
    )
  }
  await Promise.all(ordered.map(card))

  // The cover, above the guidelines.
  cpSync(
    join(WEB, 'scripts/design-system-cover.html'),
    join(PROJECT, 'components/Cover/preview.html'),
  )

  // The logo and the icons are uploads: the index names them.
  const uploadsPath = join(OUT, 'uploads.json')
  const uploads = (
    existsSync(uploadsPath) ? JSON.parse(readFileSync(uploadsPath, 'utf8')) : {}
  ) as {
    [file: string]: Upload & { sha: string }
  }
  const missing: string[] = []
  const assetGroups: { [group: string]: unknown } = {}
  for (const { group, tile, files: list } of ASSETS) {
    const records: { [name: string]: unknown } = {}
    for (const file of list) {
      const bytes = readFileSync(join(ROOT, file))
      const sha = createHash('sha256').update(bytes).digest('hex')
      const name = file.split('/').at(-1)!
      const upload = uploads[file]
      if (upload?.sha !== sha) {
        missing.push(file)
        continue
      }
      records[name] = {
        name,
        blob: upload.blob,
        size: bytes.length,
        type: TYPES[name.split('.').at(-1)!],
      }
    }
    assetGroups[group] = { name: group, tile, order: Object.keys(records), files: records }
  }
  write(
    'assets/Logo/README.md',
    `The smooth visor skull with its red eye, in SVG, the name drawn as paths: no font to install. Never the pixel version.

- \`skull-bone\`, \`signature-bone\` on a dark background; \`skull-black\`, \`signature-black\` on a light one.
- \`skull-one-ink\` for a single color: print, engraving.
- In an interface, the \`Logo\` component: it follows the theme.
- The logo is not under the MIT license of the code: it belongs to Industrieh, all rights reserved.
`,
  )
  write(
    'assets/Icons/README.md',
    `The icon of the apps, ready for the web and for installing.

- \`icon-1024\` is the base for app icons. The small sizes, 16, 32 and 48, have a larger visor and eye, so that the red stays visible: never replace them with a reduced large one.
- \`apple-touch-icon\` and \`icon-maskable-512\` are square: the system cuts the corners itself.
`,
  )

  // The index: kept from claude.ai, with what this build changes. Sent last.
  const livePath = join(OUT, 'live/design-system.json')
  if (!existsSync(livePath)) {
    console.log(
      `Read project/design-system.json of the design system on claude.ai into ${relative(ROOT, livePath)}, then run this again.`,
    )
    process.exit(2)
  }
  const live = JSON.parse(readFileSync(livePath, 'utf8'))
  const by = args.find((a) => a.startsWith('--by='))?.slice(5) ?? live.lastChange?.by ?? 'Claude'
  const index = {
    ...live,
    namespace: NAMESPACE,
    libraries,
    groups: ASSETS.map((a) => a.group),
    assetGroups,
    lastChange: {
      by,
      at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      via: `GitHub · Industrieh/ui@${commit}`,
      note: `Built from the repository at ${commit}${dirty ? ', with changes not committed yet' : ''}.`,
    },
  }
  delete index.editing
  delete index.source
  write('design-system.json', `${JSON.stringify(index, null, 1)}\n`)

  const count = readdirSync(PROJECT, { recursive: true, withFileTypes: true }).filter((d) =>
    d.isFile(),
  ).length
  console.log(
    `Built ${count} files in ${relative(ROOT, PROJECT)}: ${ordered.length} components, from ${commit}${dirty ? ' and changes not committed yet' : ''}.`,
  )
  if (missing.length) {
    console.log(
      `\nUpload these to the design system, record them in ${relative(ROOT, uploadsPath)} ({ "<file>": { "blob", "size", "type", "sha" } }), then run this again:`,
    )
    for (const file of missing) console.log(`  ${file}`)
    process.exit(3)
  }
}

if (import.meta.main) await main()
