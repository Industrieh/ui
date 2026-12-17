# Log

What was done, day by day, the most recent at the top. Choices and their reasons are in [decisions.md](decisions.md).

## Where things stand

| Topic                   | State                                    |
| ----------------------- | ---------------------------------------- |
| Guidelines              | Approved, in their clean, pastel version |
| `ui-styles`, `ui-react` | Ready and tested, **not published**      |
| `ui-native`             | Not started, only its theme exists       |
| Orbit                   | Mockups done, code not changed yet       |
| Other apps              | Not started                              |

### To do

- [ ] Move Orbit to `@industrieh/ui-react`. First choose how to install it while nothing is published.
- [ ] Draw the Releases page of Orbit.
- [ ] Try the components in a real Tauri window.
- [ ] Update the design system on claude.ai from this repository: it lacks Combobox, DateField, Tooltip, the new Select and the violet accent, and it is still in French.
- [ ] Create `ui-native` with WargameApp. HeroUI buttons keep their pill shape there: to be settled then.
- [ ] Turn publishing back on when an app needs it.

## 2026-12-17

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

## Mockups

They are on claude.ai, visible only to their owner.

| Mockup                                                       | Link                                                |
| ------------------------------------------------------------ | --------------------------------------------------- |
| Industrieh design system                                     | <https://claude.ai/artifact/7HzMYgCD7k4SBtNs32B6Fc> |
| Orbit                                                        | <https://claude.ai/artifact/4KpXHiYLxnxDHkHz3mzmtk> |
| calc40k and kteam, proposed on December 17, not approved yet | <https://claude.ai/artifact/V1fnid5gXLUbHRkaqRdimJ> |
