# @industrieh/ui-react

The components of the Industrieh design system, for React. Two themes, English and French, behavior from [React Aria](https://react-spectrum.adobe.com/react-aria/).

Every component, live, with its props: https://industrieh.github.io/ui/

## Install

```sh
bun add @industrieh/ui-react@beta @industrieh/ui-styles@beta
# or
npm install @industrieh/ui-react@beta @industrieh/ui-styles@beta
```

Keep `@beta` while the versions are betas: without it, npm gives the first one and stays there.

It needs React 19.2 or later.

## Use it

```css
/* With Tailwind 4 */
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
```

Without Tailwind, `@industrieh/ui-react/styles.css` is enough.

```html
<html lang="en" data-theme="dark">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  </head>
  <body class="ih-root">
```

```tsx
import { Box, Button, Page, UiProvider } from '@industrieh/ui-react'

export function App() {
  return (
    <UiProvider locale="en-GB">
      <Page title="Tickets" action={<Button variant="primary">Create a ticket</Button>}>
        <Box title="Sprint 1">…</Box>
      </Page>
    </UiProvider>
  )
}
```

- **Theme**: `data-theme="dark"` or `"light"` on `<html>`. Without it, the app follows the computer, and so do the `dark:` classes of Tailwind. `ThemeSwitch` lets the reader choose, and keeps the choice: [Get started](https://industrieh.github.io/ui/#/start) has the script that puts it on before the page shows.
- **Phone**: with `viewport-fit=cover`, the app goes up to the edges of the screen, and the components stay away from the notch and from the home bar. Without it, the browser leaves a band on each side.
- **Language**: `UiProvider` sets the words of the components and the format of dates and numbers.
- **Links**: with a client router, give its navigation to `UiProvider` in `navigate`. The links of the components, and `Link` in your own texts, then change the page without loading it again.
- **`onChange` gives the value**, not the event. `Field` and `Checkbox` are the exception: they follow `<input>`.

### Desktop apps

`@industrieh/ui-react/desktop` adds the window bar and the launch screen of a [Tauri](https://tauri.app) app. It does not depend on Tauri.

```tsx
import { Launch, WindowBar } from '@industrieh/ui-react/desktop'
```

### A page to read

`@industrieh/ui-react/docs` adds what a site of docs or a guide needs. An app that does not import it does not load what colors the code.

```tsx
import { CodeBlock, Heading, Prose, TableOfContents } from '@industrieh/ui-react/docs'

;<Prose aside={<TableOfContents items={[{ id: 'build', title: 'Build' }]} />}>
  <h1>Deploy a site</h1>
  <p>The site goes online with its address.</p>
  <Heading id="build">Build</Heading>
  <CodeBlock title="deploy.ts" code={code} />
</Prose>
```

- `Prose` gives a look to the bare tags it holds, so what Markdown gives goes in as it is. With MDX, give `Heading` for `h2` and `h3`, `Code` for `code` and `CodeBlock` for `pre`. For a text that comes as HTML, put the class `ih-prose` on the element that gets it.
- `TableOfContents` marks the part being read. In a narrow place, it is a box to open above the text.
- `Steps` numbers what to do in order, `Preview` shows something that runs with its code, and `Pager` leads to the page before and to the page after.
- `Callout` is a note or a trap next to the text, and `PropsTable` the props of a component or the options of a function.

### Motion

By default, what opens is there at once. For an app where it moves, add [`@industrieh/ui-motion`](https://www.npmjs.com/package/@industrieh/ui-motion): one component to put in the app, and nothing to change in your screens.

### Your own logo

`AppBar` and `WindowBar` show the Industrieh skull, which is [not free to use](#license). Give them yours with `logo`: an `<svg>` or an `<img>`, sized for you.

```tsx
<AppBar name="acme" logo={<img src="/acme.svg" alt="" />} />
```

`logo={null}` shows no logo at all.

## Going further

The design rules, the gallery, accents and HeroUI themes are in [the repository](https://github.com/Industrieh/ui).

## License

[MIT](LICENSE), **except the logo**: the visor skull belongs to Industrieh, all rights reserved. `Logo` shows it, and so do `AppBar` and `WindowBar` unless you give them [your own](#your-own-logo). The terms are at the end of the [license](LICENSE).
