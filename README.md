# Industrieh UI

The design system of all the Industrieh apps: colors, rules, logo and components. **This repository is the source of truth for the design.**

> The packages are in beta: a prop can still change from one version to the next.

| Package                 | Holds                                                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `@industrieh/ui-react`  | The web components, for React. `/desktop` adds the window bar and the launch screen of Tauri apps, `/docs` what a page to read is made of. |
| `@industrieh/ui-styles` | The colors, the font, the CSS, the Tailwind theme and the HeroUI themes. Without React.                                                    |
| `@industrieh/ui-motion` | Smooth motion for the components, for the apps that want it. The others do without.                                                        |
| `@industrieh/ui-charts` | Animated charts: bars, lines, live values, parts of a whole. Drawn here, without another library.                                          |

`apps/web` is the gallery, which is also the site of the design system: how to start, the foundations, and every component with its code, in light and dark. It goes online at https://industrieh.github.io/ui/ with each release, so it shows the version that is on npm (`.github/workflows/pages.yml`). `brand` holds the logo and the icons.

To know where things stand: [the log](docs/LOGS.md).

## Using the components in an app

The packages are public, on npm.

### Install

```sh
bun add @industrieh/ui-react@beta @industrieh/ui-styles@beta
# or
npm install @industrieh/ui-react@beta @industrieh/ui-styles@beta
```

Keep `@beta` while the versions are betas: without it, npm gives the first one, `0.1.0-beta.0`, and stays there.

### In the code

```css
/* With Tailwind 4 */
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
```

```html
<html lang="en" data-theme="dark">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  </head>
  <body class="ih-root">
```

```tsx
import { Box, Button, Page, UiProvider } from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop' // Tauri apps only
import { CodeBlock, Prose } from '@industrieh/ui-react/docs' // A site of docs, a guide

;<UiProvider locale="en-GB">
  <Page title="Tickets" action={<Button variant="primary">Create a ticket</Button>}>
    <Box title="Sprint 1">…</Box>
  </Page>
</UiProvider>
```

- **Theme**: `data-theme="dark"` or `"light"` on `<html>`. Without it, the app follows the computer, and so do the `dark:` classes of Tailwind. `ThemeSwitch` lets the reader choose, and keeps the choice: [Get started](https://industrieh.github.io/ui/#/start) has the script that puts it on before the page shows.
- **Phone**: with `viewport-fit=cover`, the app goes up to the edges of the screen, and the components stay away from the notch and from the home bar. Without it, the browser leaves a band on each side.
- **Language**: `UiProvider` sets the words of the components and the format of dates and numbers. English and French.
- **Links**: with a client router, give its navigation to `UiProvider` in `navigate`. The links of the components, and `Link` in your own texts, then change the page without loading it again.
- **Tailwind**: `bg-block`, `text-muted`, `border-line`, `rounded-control`… follow the guidelines.
- **Without Tailwind**: `@industrieh/ui-react/styles.css` is enough.

### An app that moves

What opens, closes, is chosen or changes place moves there instead of jumping, once `@industrieh/ui-motion@beta` is installed. An app without it works the same.

```css
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-motion/styles.css';
```

```tsx
import { UiMotion } from '@industrieh/ui-motion'

;<UiProvider locale="en-GB">
  <UiMotion />…
</UiProvider>
```

Nothing else changes in the app, and nothing moves for a reader who asked the computer for less motion. What moves, and how long it takes: [its page](packages/ui-motion/README.md).

### An app with charts

`@industrieh/ui-charts@beta` draws bars, lines, live values and the parts of a whole, in the colors of the app. Its style is already in the one of the components.

```tsx
import { BarChart } from '@industrieh/ui-charts'

;<BarChart
  label="Visits"
  labels={['Mon', 'Tue']}
  series={[{ name: 'Visits', values: [820, 910] }]}
/>
```

They move by themselves, with `ui-motion` or without. What each one is for: [its page](packages/ui-charts/README.md).

### An app with its own accent

The guidelines allow one accent color per app. Grays, states and shapes do not change.

```css
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/accents/violet.css';
```

Five accents exist: `violet`, `blue`, `teal`, `orchid` and `rose`. They are in `packages/ui-styles/accents.json`. The tests refuse an accent that is not readable.

They go with the default theme and with [Zen](#an-app-with-its-own-theme), whose own color is an indigo: import the accent after the theme. Glass and Blade Runner keep their own, as some accents could not be read on them.

### An app with its own theme

A theme is **one file, in plain Tailwind 4**. Paste it in your app, and import it with the styles:

```css
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
@import './theme.css';
```

```css
/* theme.css */
@theme {
  --color-ground: light-dark(#f4f1ea, #14110f);
  --color-block: light-dark(#fffdf8, #1f1b18);
  --radius-block: 6px;
}
```

- **The [theme editor](https://industrieh.github.io/ui/#/theme)** of the site writes the file for you. It shows an app that wears it, in both themes and on a phone, says what is hard to read, and makes a link to share it.
- **Three themes are ready to import**: Zen, plain and quiet, in slate and indigo, for the apps where people work all day; Glass, clear panels on a soft light; and Blade Runner, neon signs, pink and cyan, at night when it is dark, at dawn when it is light. `@import '@industrieh/ui-styles/themes/zen.css';`, `themes/glass.css` or `themes/blade-runner.css` takes the place of `./theme.css`. The editor shows them, in "Start from".
- **To start by hand**, copy the default theme: `node_modules/@industrieh/ui-styles/dist/theme.css`, or [on the site](https://industrieh.github.io/ui/#/foundations/theme). It holds every variable, with what it is for.
- **The list is closed**: colors, radii, shadows, the light of a title, the background of the page, the blur of what opens above it, fonts. A theme never reaches a component on its own. The spaces, the sizes and the motion stay the same in every theme. Another name does nothing to the components.
- **`light-dark(light, dark)`** gives the color of the light theme, then the one of the dark theme. A single color is for both.
- **A line left out** keeps its default value.
- **Each name is a class**, as anywhere in Tailwind: `--color-block` is `bg-block`, `--radius-control` is `rounded-control`, `--shadow-above` is `shadow-above`.
- **An accent** imported too wins over the four colors it changes. `forced-colors` and `prefers-contrast` win over both.
- **A font** of the theme is loaded in the same file, with `@font-face`, above `@theme`.

A theme needs Tailwind 4. It does not reach HeroUI, which has its own theme below. The tests check the contrast of the ones we ship, not of yours: the editor measures it, and the rules are in [the guidelines](docs/guidelines.md#a-theme-of-its-own).

### An app with a need of its own

An app changes the look of the components with an accent or a theme file, and nothing else. It never writes an `--ih-` variable: the components rely on them, and a new version can change them. For a color or a size of its own, an app writes its own variables, with its own prefix, from the `--ih-` ones:

```css
.ih-root {
  --orbit-lane: var(--ih-head);
}
```

Say so in this repository first: what two apps need belongs here.

### An app on HeroUI

To give it the colors of the guidelines without rewriting its screens:

| App                            | To import after the HeroUI styles                                          |
| ------------------------------ | -------------------------------------------------------------------------- |
| Web, `@heroui/styles`          | `@industrieh/ui-styles/heroui.css`, or `heroui.<accent>.css`               |
| Mobile, `heroui-native/styles` | `@industrieh/ui-styles/heroui-native.css`, or `heroui-native.<accent>.css` |

## Working on the components

You need Bun 1.4.5.

```sh
bun install
bun run dev      # the gallery, on http://localhost:5173
bun run check    # build, format, lint, types and tests: run it before pushing
```

The gallery follows what you change, in the components and in the styles.

## Changing the design

1. A color, a size, a radius or a shadow: `packages/ui-styles/tokens.json`. The theme file, the variables and the classes come from it. The size of a text is also written in the styles, and a test says where they differ. A rule: `docs/guidelines.md`. A component: `packages/ui-react`, and its style in `packages/ui-styles/src/components`, written [like the others](docs/conventions.md). How it moves: `packages/ui-motion`. A chart: `packages/ui-charts`.
2. For a component, read its page of the gallery again: `bun run docs:review` ([how](docs/component-docs.md)).
3. Look at the result in the gallery, then run `bun run check`.
4. Run `bun run changeset` and say what changes, in one sentence.
5. Log it in `docs/LOGS.md`, and in `docs/decisions.md` if it is a choice.

**A pull request that changes a published package carries a changeset.** Without one, the change is merged and never released. Docs, tests, CI and the gallery need none. Never edit a `version` field by hand: that is what `bun run changeset:version` is for.

**`main` only changes through a pull request**, for everyone, administrators included. Every check of the [CI](.github/workflows/ci.yml) must be green, and the merge is a squash or a rebase. No approval is needed.

## How a release happens

Same setup as [starmap](https://github.com/Industrieh/starmap).

1. Changesets land on `main`.
2. The [Version workflow](.github/workflows/version.yml) opens a `chore: version packages` pull request: it bumps the versions, writes the `CHANGELOG.md` files and deletes the changesets. A bot opens it, so its checks wait for a click: **Approve workflows to run**, on the pull request, again each time `main` moves and the bot updates it. **Merging it publishes nothing.**
3. Publishing a GitHub release from the resulting commit, with a tag that starts with `v` (`v0.1.0-beta.1`), runs the full check suite and, if green, publishes to npm: `ui-styles` first, then `ui-react` and `ui-motion` once `ui-styles` can be installed, which takes npm a minute or two, and `ui-charts` after `ui-react`. No npm token is involved: each package trusts the `release.yml` of this repository ([trusted publishing](https://docs.npmjs.com/trusted-publishers)). The site is updated last.

To correct the site without a release: Actions, Pages, "Run workflow". From `main`, it also shows what is not on npm yet.

The repository is in pre-release mode ([`.changeset/pre.json`](.changeset/pre.json), tag `beta`): versions come out as `0.1.0-beta.N`. To leave it, run `bunx changeset pre exit`.

| Command                     | What it does                                                               |
| --------------------------- | -------------------------------------------------------------------------- |
| `bun run changeset`         | Describes a change to release                                              |
| `bun run changeset:status`  | Lists what is waiting                                                      |
| `bun run changeset:version` | Bumps the versions, as the pull request does                               |
| `bun run release:dry-run`   | Says what would be published, and checks it. Publishes nothing             |
| `bun run release:publish`   | Publishes. Meant for the [Release workflow](.github/workflows/release.yml) |

### Once, before the first release

1. Make the repository public.
2. Settings, Actions, General: tick "Allow GitHub Actions to create and approve pull requests", in the organization first, then in the repository. Leave the permissions of the workflows on "Read repository contents": each one asks for what it needs.
3. Settings, Environments: create `npm`, without any secret, and limit it to the tags `v*` ("Deployment branches and tags"). Requiring an approval there is optional. Then, on npm, make this repository the trusted publisher of each package, less than two days before the first release that publishes it: the command is at the top of [`release.yml`](.github/workflows/release.yml).
4. Settings, Pages, Source: choose "GitHub Actions". Then Settings, Environments, `github-pages`: allow the tags `v*` next to the branch `main`, since a release runs on its tag. The next release puts the site online.
5. Settings, Rules, Rulesets: create `main`, active, on the default branch, with nobody in the bypass list. Tick:
   - Restrict deletions, Block force pushes, Require linear history;
   - Require a pull request before merging: 0 approvals, squash and rebase only;
   - Require status checks to pass: `build · format · lint · types · tests`, `Node 20 · packed packages`, `Node 22 · packed packages`, `Node 24 · packed packages` and `Node 26 · packed packages`. Without the `CI /` that pull requests show in front: with it, the checks never match and every pull request stays blocked.
6. Settings, Advanced Security: turn on Secret scanning and Push protection.

## Going further

- [The guidelines](docs/guidelines.md): the design rules.
- [The decisions](docs/decisions.md): why things are the way they are.
- [The log](docs/LOGS.md): what was done, and what is left to do.
- [The method](docs/method.md): working on a screen with Claude.

## License

[MIT](LICENSE), **except the logo**: the visor skull belongs to Industrieh, all rights reserved. The terms are at the end of the [license](LICENSE).

The Barlow font is under the [SIL Open Font License](packages/ui-styles/fonts/OFL.txt).
