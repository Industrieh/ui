# Industrieh UI

The design system of all the Industrieh apps: colors, rules, logo and components. **This repository is the source of truth for the design.**

> Nothing is published yet. The installation steps below are for the first version.

| Package                 | Holds                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| `@industrieh/ui-react`  | The web components, for React. `/desktop` adds the window bar and the launch screen of Tauri apps. |
| `@industrieh/ui-styles` | The colors, the font, the CSS, the Tailwind theme and the HeroUI themes. Without React.            |

`apps/web` is the gallery: every component, in light and dark. `brand` holds the logo and the icons.

To know where things stand: [the log](docs/LOGS.md).

## Using the components in an app

The packages are private, on GitHub Packages.

### 1. Once on your computer

GitHub asks for a key to read a private package.

1. Create a key on <https://github.com/settings/tokens/new> ("classic" type), with only the `read:packages` box checked.
2. Add this line to the `~/.npmrc` file, with your key:

```
//npm.pkg.github.com/:_authToken=YOUR_KEY
```

This key stays on your computer. Never put it in a repository.

### 2. Once per app

Create an `.npmrc` file at the root of the app:

```
@industrieh:registry=https://npm.pkg.github.com
```

Then install:

```sh
bun add @industrieh/ui-react @industrieh/ui-styles
```

`npm add` should work too, but it has not been checked yet.

Careful: with this line, every `@industrieh` package is looked up on GitHub Packages. `@industrieh/starmap`, which is on npm, is not there. An app that needs both requires publishing starmap on GitHub Packages as well.

### 3. In the code

```css
/* With Tailwind 4 */
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
```

```html
<html data-theme="dark">
  <body class="ih-root">
```

```tsx
import { Box, Button, Page, UiProvider } from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop' // Tauri apps only

;<UiProvider locale="en-GB">
  <Page title="Tickets" action={<Button variant="primary">Create a ticket</Button>}>
    <Box title="Sprint 1">…</Box>
  </Page>
</UiProvider>
```

- **Theme**: `data-theme="dark"` or `"light"` on `<html>`. Without it, the app follows the computer.
- **Language**: `UiProvider` sets the words of the components and the format of dates and numbers. English and French.
- **Tailwind**: `bg-block`, `text-muted`, `border-line`, `rounded-control`… follow the guidelines.
- **Without Tailwind**: `@industrieh/ui-react/styles.css` is enough.

### An app with its own accent

The guidelines allow one accent color per app. Grays, states and shapes do not change.

```css
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/accents/violet.css';
```

Accents are in `packages/ui-styles/accents.json`. The tests refuse an accent that is not readable.

### An app on HeroUI

To give it the colors of the guidelines without rewriting its screens:

| App                            | To import after the HeroUI styles                                        |
| ------------------------------ | ------------------------------------------------------------------------ |
| Web, `@heroui/styles`          | `@industrieh/ui-styles/heroui.css`, or `heroui.violet.css`               |
| Mobile, `heroui-native/styles` | `@industrieh/ui-styles/heroui-native.css`, or `heroui-native.violet.css` |

### In a CI, Docker or EAS

Same principle: the `@industrieh:registry=…` line is in the repository, the key comes from a secret.

```
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

On GitHub Actions, there is no key to create: `GITHUB_TOKEN` is enough once the app is allowed on the page of the package, "Package settings", "Manage Actions access".

## Working on the components

You need Bun 1.4.5.

```sh
bun install
bun run dev      # the gallery, on http://localhost:5173
bun run check    # build, format, lint, types and tests: run it before pushing
```

## Changing the design

1. A color or a size: `packages/ui-styles/tokens.json`. A rule: `docs/guidelines.md`. A component: `packages/ui-react`.
2. Look at the result in the gallery, then run `bun run check`.
3. Run `bun run changeset` and say what changes, in one sentence.
4. Log it in `docs/LOGS.md`, and in `docs/decisions.md` if it is a choice.

## Publishing a version

Paused for now. When it becomes useful:

1. On GitHub, Actions tab, "Release", "Run workflow". A "Version packages" pull request opens.
2. Merge it, then run "Release" again: the packages go to GitHub Packages.
3. In an app: `bun add @industrieh/ui-react@latest @industrieh/ui-styles@latest`.

One-time setting, so that GitHub can open this pull request: Settings, Actions, General, "Allow GitHub Actions to create and approve pull requests", in the organization, then in the repository.

## Going further

- [The guidelines](docs/guidelines.md): the design rules.
- [The decisions](docs/decisions.md): why things are the way they are.
- [The log](docs/LOGS.md): what was done, and what is left to do.
- [The method](docs/method.md): working on a screen with Claude.
