/** The texts of the design system: what the repository and the site say, in markdown. */
import { readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

import accents from '../../../../packages/ui-styles/accents.json'
import type { ComponentDoc, PropDoc } from '../../src/site/api'
import { REPO, SITE, source } from '../../src/site/links'
import type { Page } from './pages'
import { ROOT } from './paths'

/** A doc of the repository. Its links lead to GitHub: the other files are not sent. */
export function repositoryDoc(path: string): string {
  return readFileSync(join(ROOT, path), 'utf8').replace(
    /\]\((?!https?:|#)([^)#]+)(#[^)]+)?\)/g,
    (_, link: string, anchor = '') => {
      const file = relative(ROOT, join(ROOT, dirname(path), link)).replaceAll('\\', '/')
      return `](${source(file)}${anchor})`
    },
  )
}

/** `violet, blue or teal` */
const ACCENT_NAMES = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(
  Object.keys(accents),
)

/** The first page: the guidelines, then how to use them in code. */
export const brandBook = (commit: string): string =>
  `${repositoryDoc('docs/guidelines.md')
    .replace(/^# .*\n+/, '')
    .trim()}

## In code

The components are \`@industrieh/ui-react\`, on npm: [get started](${SITE}#/start). In an app every token is a CSS variable with the \`--ih-\` prefix, \`var(--ih-block)\`, or a Tailwind class, \`bg-block\`. Here, in mockups, the same tokens have no prefix: \`var(--block)\`.

An app takes one accent at most: ${ACCENT_NAMES}. Its four colors are the tokens \`<accent>-action\`, \`<accent>-action-hover\`, \`<accent>-on-action\` and \`<accent>-accent\`, which replace \`action\`, \`action-hover\`, \`on-action\` and \`accent\`.

## Where this comes from

This design system is built from [Industrieh/ui](${REPO}) at \`${commit}\`: tokens, guidelines, logo, and every component with its page and its examples, running. The repository is the source of truth: a change made here is lost at the next update. Change the repository instead.
`

/** What is said next to the pictures of `brand/`, by group. */
export const PICTURE_NOTES = {
  Logo: `The smooth visor skull with its red eye, in SVG, the name drawn as paths: no font to install. Never the pixel version.

- \`skull-bone\`, \`signature-bone\` on a dark background; \`skull-black\`, \`signature-black\` on a light one.
- \`skull-one-ink\` for a single color: print, engraving.
- In an interface, the \`Logo\` component: it follows the theme.
- The logo is not under the MIT license of the code: it belongs to Industrieh, all rights reserved.
`,
  Icons: `The icon of the apps, ready for the web and for installing.

- \`icon-1024\` is the base for app icons. The small sizes, 16, 32 and 48, have a larger visor and eye, so that the red stays visible: never replace them with a reduced large one.
- \`apple-touch-icon\` and \`icon-maskable-512\` are square: the system cuts the corners itself.
`,
}

/** The page of a component. `pages` gives their names to the links. */
export function componentReadme(component: ComponentDoc, page: Page, pages: Page[]): string {
  const { name, from, description, props, attributes, shapes } = component
  const { doc } = page
  const nameOf = (id: string) => pages.find((other) => other.id === id)?.name ?? id
  const beside = page.files.filter((file) => file !== component.file)

  const sections = [
    description,
    `On the site, with every example and its code: [${page.name}](${SITE}#/components/${page.id}).`,
    `\`\`\`tsx\nimport { ${name} } from '${from}'\n\`\`\``,
    beside.length > 0 &&
      `It is described with ${beside.map((file) => `\`${pascalCase(file)}\``).join(', ')} on the page "${page.name}".`,
    '## About',
    ...doc.about,
    '## When to use it',
    bullets(doc.use),
    ...(doc.instead
      ? [
          '## Use something else for',
          bullets(doc.instead.map(([need, id]) => `${need}: ${nameOf(id)}`)),
        ]
      : []),
    ...(props.length > 0 ? ['## Props', propsTable(props)] : []),
    attributes.length > 0 &&
      `Every attribute of ${attributes.map((tag) => `\`<${tag}>\``).join(', ')} goes through too.`,
    ...shapes.flatMap((shape) => [`### ${shape.name}`, shape.description, propsTable(shape.props)]),
    ...(doc.keys
      ? [
          '## Keyboard',
          bullets(
            doc.keys.map(([keys, does]) => `${keys.map((key) => `\`${key}\``).join(' ')}: ${does}`),
          ),
        ]
      : []),
    '## Accessibility and tips',
    bullets(doc.accessibility),
    ...(page.more.length > 0
      ? ['## Examples', bullets(page.more.map(({ title, note }) => `**${title}**: ${note}`))]
      : []),
  ]
  return `${sections.filter(Boolean).join('\n\n')}\n`
}

const bullets = (lines: string[]) => lines.map((line) => `- ${line}`).join('\n')

function propsTable(props: PropDoc[]): string {
  const rows = props.map((prop) => [
    `\`${prop.name}\`${prop.required ? ' (required)' : ''}`,
    `\`${prop.type}\``,
    prop.default ? `\`${prop.default}\`` : '',
    prop.description,
  ])
  return [['Prop', 'Type', 'Default', 'What it does'], ['---', '---', '---', '---'], ...rows]
    .map((cells) => `| ${cells.map(inCell).join(' | ')} |`)
    .join('\n')
}

/** A text that stays in one cell of a table. */
const inCell = (text: string) => text.replaceAll('|', '\\|').replaceAll('\n', ' ')

/** `date-field` → `DateField`. */
const pascalCase = (name: string) =>
  name.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase())
