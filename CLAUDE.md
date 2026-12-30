# CLAUDE.md

The design system of the Industrieh apps. **This repository is the source of truth for the design**: colors, rules, logo, components. The design system on claude.ai and the `industrieh` skill are only copies: the first is built from here by `bun run design-system`. When they contradict this repository, this repository is right.

Before starting, read:

1. [docs/LOGS.md](docs/LOGS.md), "Where things stand" and the latest entries;
2. [docs/decisions.md](docs/decisions.md), so as not to reopen a choice already made;
3. [docs/guidelines.md](docs/guidelines.md), before drawing anything;
4. [docs/conventions.md](docs/conventions.md), before writing or changing the code of a component.

## Everything is in English

Absolutely everything in this repository: docs, comments, code, names of files and variables, tests, gallery, log entries, changesets, commit messages, pull requests. This holds even when the user writes in French: answer them in French, write the files in English.

The only exception is the `fr` object in `packages/ui-react/src/lib/labels.ts`, the French translation shown by apps in French, and the tests that check it. `tests/english.test.ts` fails on any other text with French characters. It cannot see French without accents: reread what you write.

American spelling: color, gray, center.

## Keep a trace

Every session that changes the repository leaves a trace, together with the change.

- **[docs/LOGS.md](docs/LOGS.md)**, always. An entry under today's date, at the top: the request, what was done, what was checked and how, what was not. Update "Where things stand" and "To do".
- **[docs/decisions.md](docs/decisions.md)**, for every choice: what is kept, what is ruled out, why. An old decision is never rewritten, a new one replaces it.
- Also note what the user turned down, with their reasons: it avoids suggesting it again.
- Write what really happened. A test that was not run is "not checked".
- Never a key, a password or personal data in these files.

The `.claude/hooks/log-reminder.ts` hook sends Claude Code back once when it finishes without touching the log.

## Publishing belongs to the user

The packages go to npm, in public, the same way as starmap ([how a release happens](README.md#how-a-release-happens)). The first beta is online since 2026-12-17.

- Never run `npm publish`, `bun publish`, `bun run release:publish` or `scripts/publish.ts`, and never create a GitHub release, unless the user asks for it: **a published GitHub release sends the packages to npm**, and a version on npm cannot be taken back.
- Every change an app can see gets its changeset.
- The workflows and the scripts of `scripts/` follow the ones of starmap. A fix made here probably belongs there too: say so.
- This repository is meant to be public: nothing private in the docs, the log or the commits.

## Where things go

| Folder                                                    | Holds                                       |
| --------------------------------------------------------- | ------------------------------------------- |
| `packages/ui-styles/tokens.json`                          | The only source of colors, sizes, shadows   |
| `packages/ui-styles/accents.json`                         | The accent of one app                       |
| `packages/ui-styles/themes/`                              | The themes an app can import, one file each |
| `packages/ui-styles/contrast.json`                        | What has to be read on what, and how well   |
| `packages/ui-styles/src/components/`                      | The `ih-…` classes, one file per component  |
| `packages/ui-styles/src/components.css`                   | The list of these files, in their order     |
| `packages/ui-styles/scripts/themes.ts`                    | What is generated: CSS, theme file, HeroUI  |
| `packages/ui-react/src/components/`                       | One file per component                      |
| `packages/ui-react/src/lib/`                              | What several components need, written once  |
| `packages/ui-react/src/index.ts`, `desktop.ts`, `docs.ts` | What is exported                            |
| `packages/ui-motion/`                                     | How the components move, for who wants it   |
| `packages/ui-react/src/kit.ts`                            | What the other packages take from this one  |
| `packages/ui-charts/`                                     | The charts, drawn and moved there           |
| `packages/ui-charts/src/core/`                            | What they compute, without a browser        |
| `apps/web/src/examples/`, `catalog.ts`                    | One example per file, listed in the gallery |
| `apps/web/src/docs.ts`                                    | What each page says around its props        |
| `apps/web/src/theme/`, `pages/theme/`                     | The theme editor: its logic, then its page  |
| `brand/`                                                  | The logo and the icons                      |
| `apps/web/docs-reviews.json`                              | Which pages were read again, by a command   |
| `apps/web/scripts/design-system/`                         | The design system of claude.ai, built       |
| `docs/design-system.json`                                 | What the design system on claude.ai shows   |
| `docs/`                                                   | Guidelines, conventions, log, decisions     |
| `scripts/`                                                | Versions, publishing, test of the packages  |
| `tests/`                                                  | Checks on the repository as a whole         |

`packages/ui-native` does not exist yet: it will come with WargameApp, on HeroUI Native.

## Commands

Bun 1.4.5, never npm or yarn.

```sh
bun run dev      # the gallery
bun run check    # build, format, lint, types, tests
bun run changeset
bun run docs:review   # the pages of the components to read again
bun run design-system # the design system of claude.ai, built from here
```

A change is done when `bun run check` passes, the result was looked at in the gallery (dark and light themes, bone and violet accents, and on a phone: the "Phone" switch of the components, and the site 390px wide), and the design system on claude.ai shows it.

## Rules

- **Every component is written the same way**: the one of [docs/conventions.md](docs/conventions.md), starting from the closest one that is there. Never a second name, a second helper or a second style for what already has one. A pattern that comes back is written on that page, with a test when one can keep it, and the components that are already there take it too.
- **Behavior comes from React Aria** as soon as there is a list, a calendar or something that opens. Do not rewrite the keyboard or the focus by hand.
- **No hard-coded color**, in CSS or in TSX: `var(--ih-…)`. A test checks it.
- **A theme is one file of Tailwind 4**, `@theme`, with a closed list of variables. A look that a theme has to change is a token, never a rule on a component.
- **The `--ih-` prefix is required.** Without it, `--accent` or `--muted` would change the colors of an app on HeroUI or shadcn.
- **CSS stays in `@layer components`**, so that the Tailwind classes of an app win: the build puts every rule of `packages/ui-styles/src/` there. What a finger, a phone, less motion or more contrast changes goes in the last files of the list.
- **How a component moves is in `packages/ui-motion`**, never in the component: an app does without it. A component that is added or changed is looked at with it and without, and gets its motion in the same change. The charts move by themselves: a chart that is drawn is what it is.
- **No word written in a component**: go through `useLabels()`, in English and French. Numbers go through `useFormat()`.
- **A callback gives the value**, never the event: `onChange(value)`, `onClose()`. Exceptions: `Button`, `Field` and `Checkbox`, which follow `<button>` and `<input>`.
- **A desktop-only component** goes in `desktop.ts`. The package never depends on Tauri. One for a page to read, like `CodeBlock`, goes in `docs.ts`.
- **A new component** comes with its style, its export, its example in the gallery (a file in `apps/web/src/examples/`, listed in `catalog.ts`, described in `docs.ts`, with its drawing in `site/pictos.tsx`), its tests, and a changeset. The steps, in order: [docs/component-docs.md](docs/component-docs.md#a-new-component).
- **claude.ai follows.** The design system on claude.ai is built from this repository. A change to the tokens, the guidelines, the logo, a component or an example is not finished until it shows there: follow [docs/design-system.md](docs/design-system.md), as part of the change, before its pull request is merged. A hook reminds you.
- **A component and its page change together.** After any change to a component or its style, run `bun run docs:review` and follow [docs/component-docs.md](docs/component-docs.md): read the page again, correct it, look at it, then sign it with `bun run docs:review <names>`. Never sign a page you did not read. A test fails until it is done.
- **Every prop has a comment** that says what it does: the site and the editors show it. A test checks it.
- **Removing or renaming a prop** breaks the apps: `minor` changeset while in 0.x, with the steps to follow in its text.
- No commit or push unless asked. `main` is protected: when asked, push a branch and open a pull request, never `main` itself.
