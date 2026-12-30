# The design system on claude.ai

The design system "Industrieh" on claude.ai is what Claude reads to draw mockups. It is a copy of this repository, built by a command: the tokens, the guidelines, the logo and the icons, and every component with its page and the examples of the site, running. **It is updated each time something it shows changes**, so it never says something this repository no longer says.

## In short

```sh
bun run design-system            # builds the packages, then .design-system/project/
bun run design-system --synced   # once it is sent: records what claude.ai shows
bun run design-system --status   # is claude.ai behind?
```

`docs/design-system.json` records the fingerprint of what claude.ai shows. When Claude Code finishes, `.claude/hooks/design-system-reminder.ts` sends it back once if the inputs changed since.

## When

As part of the change, before its pull request is merged: a change an app can see is not finished while claude.ai does not show it. The inputs are listed in `INPUTS`, in `apps/web/scripts/design-system/record.ts`: tokens, accents, styles, fonts, components, examples, texts of the pages, guidelines, method, `brand/`, and the scripts that put them together.

claude.ai can then be ahead of npm until the next release, as `main` is. That is accepted: it shows the design as decided.

## The steps, for Claude

Sending the files takes the tools of claude.ai artifacts, which only Claude has. A session without them says so, and the hook keeps reminding the next one.

1. Find the design system: `list_artifacts` with the type "Design System", the one titled "Industrieh".
2. Read its `project/design-system.json` (`read_file`) into `.design-system/live/design-system.json`. The build keeps what only claude.ai holds: its marker, its title, its sections.
3. `bun run design-system`. It builds the packages, then `.design-system/project/`.
4. If it lists pictures of `brand/` to upload: `upload_asset` them to the design system, write their ids in `.design-system/uploads.json` (`{ "<file>": { "blob", "size", "type", "sha" } }`, `sha` being the sha256 of the file in `brand/`), and run it again. The file is not committed: the ids belong to a private artifact. Lost, it is written again from `list_assets`, where the `source_sha256` of a picture is our `sha`.
5. Look at a few previews, in both themes: they are the examples of the site, run by the bundle.
6. `publish_files` with `mode: "replace"`: every file of `.design-system/project/`, each `as` its path under `project/`, `design-system.json` included. "replace" removes what the repository no longer has. When none has to go, the files that differ from the ones online are enough, with `mode: "patch"`: `list_files` gives the `sha256` of each.
7. `bun run design-system --synced`, and commit `docs/design-system.json` with the change.
8. In the log: what changed on claude.ai, and what was looked at.

## What it holds

| On claude.ai                            | Made from                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `tokens.json`                           | `packages/ui-styles/tokens.json`, plus the accents as `<accent>-<token>`                |
| `README.md`, `method.md`                | `docs/guidelines.md`, `docs/method.md`, links made absolute, then how to use it in code |
| `fonts/`                                | `packages/ui-styles/fonts`                                                              |
| `components/bundle.js`                  | `ui-react`, its `desktop` and its `docs`, and `ui-charts`, as `window.Industrieh`       |
| `components/lib/`                       | React and React DOM, the versions the site uses                                         |
| `components/bundle.css`                 | The styles of `ui-react`, and the Tailwind classes the examples use                     |
| `components/index.d.ts`                 | The types of the four                                                                   |
| `components/<Component>/README.md`      | The page of the site: about, when to use it, props, keys, accessibility                 |
| `components/<Component>/preview.html`   | The examples of its page that show it, compiled                                         |
| `components/Cover/preview.html`         | `apps/web/scripts/design-system/cover.html`                                             |
| `assets/Logo`, `assets/Icons` (uploads) | `brand/logo/*.svg`, `brand/favicon.svg`, `brand/*.png`                                  |
| `design-system.json`                    | The index read from claude.ai, with the assets, the libraries and `lastChange`          |

The command is `build.ts`, in `apps/web/scripts/design-system/`. Next to it, one file for each kind of thing it writes: the texts, the scripts, the previews, the pictures.

In mockups, the tokens have no prefix (`var(--block)`); in the bundle and in apps, they have it (`var(--ih-block)`). Both are defined in a preview.

## Never

- Edit the design system on claude.ai by hand: the next update replaces it. Change this repository.
- Sign with `--synced` what was not sent, or not looked at.
