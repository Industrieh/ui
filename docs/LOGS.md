# Log

What was done, day by day, the most recent at the top. Choices and their reasons are in [decisions.md](decisions.md).

## Where things stand

| Topic                   | State                                    |
| ----------------------- | ---------------------------------------- |
| Guidelines              | Approved, in their clean, pastel version |
| `ui-styles`, `ui-react` | Ready and tested, **not published**      |
| Publishing              | Ready for npm, waiting for the settings  |
| `ui-native`             | Not started, only its theme exists       |
| Orbit                   | Mockups done, code not changed yet       |
| Other apps              | Not started                              |

### To do

- [ ] Before the first release: make the repository public, allow Actions to open pull requests, create the `npm` environment with `NPM_TOKEN` ([steps](../README.md#once-before-the-first-release)).
- [ ] Publish the first beta, when the user decides.
- [ ] Move Orbit to `@industrieh/ui-react`, once the first beta is online.
- [ ] Draw the Releases page of Orbit.
- [ ] Try the components in a real Tauri window.
- [ ] Update the design system on claude.ai from this repository: it lacks Combobox, DateField, Tooltip, the new Select and the violet accent, and it is still in French.
- [ ] Create `ui-native` with WargameApp. HeroUI buttons keep their pill shape there: to be settled then.

## 2026-12-17

### Another logo in the bars

- **Request:** an option to put another logo in `AppBar` and `WindowBar`.
- **Done:** `logo` on both, with an example in the gallery, a test and a section in the README of `ui-react`.
- **Checked:** `bun run check`. In the gallery: dark with the bone accent, light with the violet one, and 390px wide in dark. An `<img>` of 300 by 100 comes out at the height of the skull, with its proportions.

### Before going public

- **Request:** remove the links that only their owner can open, leaving the git history as it is. Keep the logo out of the license, since it is not free to use.
- **Done:** list of mockups removed from this log. Logo excluded from the MIT license, in the repository and in `ui-react`, which contains its drawing.
- **Checked:** `bun run check`, and that the license shipped in `ui-react` carries the exclusion.

### Ready to publish on npm

- **Request:** make the repository and the packages public, on npm, the way starmap does it today, with the same GitHub Actions and Changesets. Prepare everything, publish nothing, in a pull request. Leave out the open pull request of starmap that changes how it publishes.
- **Done:** CI, Version and Release workflows, `scripts/publish.ts`, `scripts/relock.ts` and the Changesets configuration taken from starmap. MIT license, npm page of each package, beta versions. GitHub Packages removed.
- **Added:** `scripts/smoke.mjs`, which installs the packages as npm users get them, then draws a page on a server.
- **Added:** Claude Code is also kept from creating a GitHub release, since that now publishes.
- **Checked:** `bun run check`. In a copy of the repository: the version bump to `0.1.0-beta.0`, the checks after it, and `scripts/publish.ts --dry-run`, which publishes nothing. The packed packages installed with `npm install` and tested on Node 18, 20, 22 and 24.
- **Not checked:** the Version and Release workflows, which only run on `main` and on a release. Publishing itself. The npm token, which does not exist here yet.

### Everything in English

- **Request:** the whole project in English, docs and comments included, with the rule files updated.
- **Done:** translated the docs, comments, tests, token descriptions, gallery, workflows and messages. Renamed `charte.md` to `guidelines.md`, `methode.md` to `method.md`, the logo files, and the `tailles` and `temps` groups of `tokens.json` to `sizes` and `durations`.
- **Added:** the rule in `CLAUDE.md`, and a test that fails on French text.
- **Fixed along the way:** numbers were always written the French way. They now follow the language of `UiProvider`.
- **Checked:** `bun run check`, and the gallery in both themes and at 390px wide.

### The repository

- **Request:** a repository to share components between all the apps, as a monorepo with Bun: web in React first, mobile next, private packages.
- **Done:** read the five apps. Each had its own base: HeroUI Native (wargame-app), HeroUI web (wargame-admin), shadcn with Radix (calc40k), shadcn with Base UI (starmap docs), homemade components (Orbit). All of them use React 19 and Tailwind 4.
- **Done:** split the former kit into one file per component in `ui-react`, styles and colors in `ui-styles`, a gallery in `apps/web`.
- **Added, on React Aria:** Combobox, DateField, Tooltip, and Menu and Select rewritten. Texts in French and English through `UiProvider`.
- **Added:** violet accent, Tailwind theme, HeroUI themes for web and mobile.
- **Fixed along the way:** the tree could freeze the page when two nodes were each other's parent.
- **Checked:** contrast of every theme and accent, keyboard of the components, look in light, in dark and at 390px wide. Publishing rehearsed on a local registry, then installation with `bun add` and rendering in Next.js and in a page built by Bun. A copy of wargame-app builds with the mobile theme.
- **Not checked:** a Tauri window, a real phone, GitHub Packages, installation with `npm add`.
- **Then:** publishing paused, repository declared the source of truth for the design, this log and the Claude configuration added.

### Orbit

- **Request:** keep the color of a status configurable, and draw the Cards view, which is in use.
- **Done:** choice limited to the base colors in the settings; Cards view with the branches on the right to link a ticket.

### Claude

- **Done:** `industrieh` skill saved on the account, so that every conversation knows the guidelines.

## 2026-12-16

### The design

- **Ruled out:** the pixel style of the first logo. The interface has to stay plain and very clean, like a spaceship that is pleasant to use.
- **Kept:** the "Horizon" direction mixed with "Habitacle" and its soft boxes, then pushed towards the cleanliness of GitHub. Green added. Pastel colors kept.
- **Kept:** the smooth visor skull as the logo.
- **Done:** the guidelines and a first kit of components.

### Orbit

- **Done:** mockups of the launch screen, the tree, Overview, the sprint tickets and the project settings. They brought 19 components to the guidelines, among them Tree, Board, Drawer, WindowBar and Launch.
