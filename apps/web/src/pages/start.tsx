import { CodeBlock, Step, Steps } from '@industrieh/ui-react/docs'

import { ACCENTS } from '../site/accents'
import { Install } from '../site/install'
import { source } from '../site/links'
import { useSection } from '../site/navigation'
import { START } from '../site/pages'
import { Part } from '../site/part'
import { rich } from '../site/rich'
import { href } from '../site/route'
import { MotionSample } from './motion-sample'

const STYLES = `@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';`

const ROOT = `<html lang="en" data-theme="dark">
  <head>
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover"
    />
  </head>
  <body class="ih-root">
    <div id="app"></div>
  </body>
</html>`

const APP = `import {
  AppBar,
  Box,
  Button,
  Page,
  UiProvider,
} from '@industrieh/ui-react'

export function App() {
  return (
    <UiProvider locale="en-GB">
      <AppBar name="shop" />
      <Page
        title="Tickets"
        action={<Button variant="primary">Create a ticket</Button>}
      >
        <Box title="Sprint 1">…</Box>
      </Page>
    </UiProvider>
  )
}`

const ROUTER = `import { UiProvider } from '@industrieh/ui-react'
import { useNavigate } from 'react-router'

export function App() {
  const navigate = useNavigate()
  return <UiProvider navigate={navigate}>…</UiProvider>
}`

const SWITCH = `<AppBar name="shop">
  <ThemeSwitch />
</AppBar>`

const FIRST_PAINT = `<script>
  // The theme of the last visit, before the page shows.
  try {
    const theme = localStorage.getItem('ih-theme')
    if (theme) document.documentElement.dataset.theme = theme
  } catch {}
</script>`

const ACCENT = `@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/accents/violet.css';`

const THEME = `@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
@import './theme.css';`

const SHIPPED_THEME = `@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
@import '@industrieh/ui-styles/themes/glass.css';`

const THEME_FILE = `@theme {
  /* The light theme, then the dark one. */
  --color-ground: light-dark(#f4f1ea, #14110f);
  --color-block: light-dark(#fffdf8, #1f1b18);
  --radius-block: 6px;
  --shadow-block: 0 2px 8px rgb(0 0 0 / 0.12);
}`

const MOTION = `import { UiMotion } from '@industrieh/ui-motion'
import { UiProvider } from '@industrieh/ui-react'

export function App() {
  return (
    <UiProvider locale="en-GB">
      <UiMotion />
      …
    </UiProvider>
  )
}`

const MOTION_STYLES = `@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-motion/styles.css';`

const CHARTS = `import { LineChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

export function Visits() {
  return (
    <Box title="Visits">
      <LineChart
        area
        label="Visits each day"
        dates={['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31']}
        series={[{ name: 'shop', values: [820, 910, 870, 1040] }]}
      />
    </Box>
  )
}`

/** violet, blue, teal, orchid or rose */
const ACCENT_NAMES = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(ACCENTS)

const DESKTOP = `import { Launch, WindowBar } from '@industrieh/ui-react/desktop'`

const DOCS = `import { CodeBlock, Heading, Prose, TableOfContents } from '@industrieh/ui-react/docs'

const parts = [{ id: 'build', title: 'Build' }]

export const Guide = () => (
  <Prose aside={<TableOfContents items={parts} />}>
    <h1>Deploy a site</h1>
    <p>The site goes online with its address.</p>
    <Heading id="build">Build</Heading>
    <CodeBlock language="shell" code="bun run build" />
  </Prose>
)`

const LOGO = `<AppBar name="acme" logo={<img src="/acme.svg" alt="" />} />`

const PLAIN = `<html lang="en" data-theme="dark">
  <body class="ih-root">
    <button class="ih-btn ih-btn--primary">Create</button>
  </body>
</html>`

const HEROUI = `@import '@industrieh/ui-styles/heroui.css';`

/** From an empty app to a first screen. */
export function Start({ section }: { section?: string }) {
  useSection(section)
  return (
    <div className="flex max-w-[760px] flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1>Get started</h1>
        <p className="text-muted">
          A React app on Vite, Next.js or Tauri is set up in four steps. React 19.2 or later.
        </p>
      </div>

      <Steps>
        <Step level={2} title="Install the packages">
          <Install />
        </Step>
        <Step level={2} title="Import the styles">
          <p className="text-muted">
            {rich(
              'With Tailwind 4, the third line adds its classes: `bg-block`, `text-muted`, `border-line`. Without Tailwind, the second line is enough.',
            )}
          </p>
          <CodeBlock title="app.css" code={STYLES} />
        </Step>
        <Step level={2} title="Mark the page">
          <p className="text-muted">
            {rich(
              '`data-theme` is `dark` or `light`. Without it, the page follows the computer. `lang` is the language of the page, for screen readers. With `viewport-fit=cover`, the app goes up to the edges of a phone, and the components stay away from its notch and from its home bar.',
            )}
          </p>
          <CodeBlock title="index.html" code={ROOT} />
        </Step>
        <Step level={2} title="Build a screen">
          <p className="text-muted">
            {rich(
              '`UiProvider` sets the language of the words written by the components, and the format of dates and numbers.',
            )}
          </p>
          <CodeBlock title="app.tsx" code={APP} />
        </Step>
      </Steps>

      <Part
        id="router"
        title={START.router}
        intro="Give its navigation to `UiProvider`: the links of the components then change the page without loading it again. In Next.js, it is the `push` of `useRouter`."
      >
        <CodeBlock title="app.tsx" code={ROUTER} />
      </Part>

      <Part
        id="dark-or-light"
        title={START['dark-or-light']}
        intro="`ThemeSwitch` lets the reader choose, and the browser keeps the choice. The script goes in the `<head>` of the page: without it, the other theme shows for a moment on each visit."
      >
        <CodeBlock title="app.tsx" code={SWITCH} />
        <CodeBlock title="index.html" code={FIRST_PAINT} />
      </Part>

      <Part
        id="accent"
        title={START.accent}
        intro={`It replaces bone for the main button and what is chosen: ${ACCENT_NAMES}. Import one after the styles. It also goes over the theme Zen; Glass and Blade Runner keep their own. The colors of the states never change.`}
      >
        <CodeBlock title="app.css" code={ACCENT} />
      </Part>

      <Part
        id="theme"
        title={START.theme}
        intro="A theme is one file, in plain Tailwind 4: colors, radii, shadows, fonts. Paste it in `theme.css`, next to your styles, and import it. To change theme, replace the file."
      >
        <CodeBlock title="app.css" code={THEME} />
        <CodeBlock title="theme.css" code={THEME_FILE} />
        <p className="max-w-[70ch] text-muted">
          Each name is also a class: <code className="font-mono text-sm">--color-block</code> is{' '}
          <code className="font-mono text-sm">bg-block</code>. What a theme leaves out keeps its
          default value, and the list is closed: it is in{' '}
          <a href={href({ page: 'foundations', section: 'theme' })}>the default theme</a>, ready to
          copy. The <a href={href({ page: 'theme' })}>theme editor</a> writes the file for you, and
          shows it on an app.
        </p>
        <p className="max-w-[70ch] text-muted">
          Three themes are ready to import: Zen, plain and quiet, in slate and indigo, for the apps
          where people work all day; Glass, clear panels on a soft light; and Blade Runner, neon
          signs, pink and cyan, at night or at dawn. This site can wear them: “Theme”, in its
          settings at the top. To change one, “Start from” it in the{' '}
          <a href={href({ page: 'theme' })}>theme editor</a>.
        </p>
        <CodeBlock title="app.css" code={SHIPPED_THEME} />
      </Part>

      <Part
        id="motion"
        title={START.motion}
        intro="A package of its own, that nothing needs: with it, what opens, closes, is chosen or changes place moves there instead of jumping. `UiMotion` goes once in the app, and the components stay as they are. Nothing moves for a reader who asked the computer for less motion."
      >
        <Install packages={['@industrieh/ui-motion']} />
        <CodeBlock title="app.css" code={MOTION_STYLES} />
        <CodeBlock title="app.tsx" code={MOTION} />
        <MotionSample />
      </Part>

      <Part
        id="charts"
        title={START.charts}
        intro="Bars, lines, live values and the parts of a whole, in a package of their own. They take the theme and the accent of the app, and their style is already with the one of the components."
      >
        <Install packages={['@industrieh/ui-charts']} />
        <CodeBlock title="visits.tsx" code={CHARTS} />
        <p className="max-w-[70ch] text-muted">
          Each one has its page, from{' '}
          <a href={href({ page: 'components', id: 'bar-chart' })}>BarChart</a> to{' '}
          <a href={href({ page: 'components', id: 'sparkline' })}>Sparkline</a>.
        </p>
      </Part>

      <Part
        id="desktop"
        title={START.desktop}
        intro="The window bar and the launch screen of a Tauri app. The package does not depend on Tauri."
      >
        <CodeBlock title="app.tsx" code={DESKTOP} />
      </Part>

      <Part
        id="docs"
        title={START.docs}
        intro="Texts, blocks of code, tables of props, for a site of docs or a guide in an app. The other apps do not load them."
      >
        <CodeBlock title="guide.tsx" code={DOCS} />
      </Part>

      <Part
        id="logo"
        title={START.logo}
        intro="The visor skull belongs to Industrieh. `AppBar` and `WindowBar` take yours, and give it the height of the skull. `logo={null}` shows none."
      >
        <CodeBlock title="app.tsx" code={LOGO} />
      </Part>

      <Part
        id="without-react"
        title={START['without-react']}
        intro="`@industrieh/ui-styles` holds the CSS on its own. Import `@industrieh/ui-styles/styles.css`, then every component is an `ih-` class."
      >
        <CodeBlock title="index.html" code={PLAIN} />
      </Part>

      <Part
        id="heroui"
        title={START.heroui}
        intro="The same colors, as a HeroUI theme, for the web or for HeroUI Native. Both also exist with each accent: `heroui.violet.css`, `heroui.teal.css` and so on."
      >
        <CodeBlock title="app.css" code={HEROUI} />
      </Part>

      <p className="text-muted">
        The rules behind every component are in{' '}
        <a href={source('docs/guidelines.md')}>the design guidelines</a>.
      </p>
    </div>
  )
}
