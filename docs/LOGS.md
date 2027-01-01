# Log

What was done, day by day, the most recent at the top. Choices and their reasons are in [decisions.md](decisions.md).

## Where things stand

| Topic                   | State                                    |
| ----------------------- | ---------------------------------------- |
| Guidelines              | Approved, in their clean, pastel version |
| `ui-styles`, `ui-react` | `0.1.0-beta.5` on npm since 2026-12-29   |
| `ui-motion`             | `0.1.0-beta.1` on npm since 2026-12-29   |
| `ui-charts`             | First version ready, not on npm          |
| Publishing              | Without a token since `0.1.0-beta.4`     |
| `main`                  | Protected: pull request and green CI     |
| Site                    | Online, updated with each release        |
| `ui-native`             | Not started, only its theme exists       |
| claude.ai               | Built from here, sent with each change   |
| Accessibility           | WCAG 2.2 AA, but no screen reader yet    |
| Code                    | Reviewed on 2026-12-27, one way to write |
| Themes                  | One file, its editor, three to import    |
| On a phone              | Edges and bars done, no real iPhone yet  |
| Orbit                   | Mockups done, code not changed yet       |
| calc40k                 | What it asked for is here, not on npm    |
| Other apps              | Not started                              |

### To do

- [ ] When leaving the beta (`bunx changeset pre exit`), take `@beta` off the READMEs. A test asks for it.
- [ ] Make this repository the trusted publisher of `ui-motion` on npm, less than two days before the next release that holds it. The command is at the top of `release.yml`, and needs npm 11.15 or newer.
- [ ] `scripts/publish.ts` stops before publishing in Git Bash on Windows, whose `tar` takes `C:` for a computer. It works from PowerShell. To correct, here and in starmap.
- [ ] Try `ui-motion` in Safari and on a real phone, and tell whether the times are right once it was used for a few days: they are in its `styles.css` and in `src/times.ts`.
- [ ] A release went through without it on 2026-12-28: delete the `NPM_TOKEN` secret of the `npm` environment, and revoke the token on npm.
- [ ] Bring to starmap the correction of `scripts/publish.ts` made on 2026-12-24: when npm does not answer, nothing is published. With it, the one of 2026-12-26: a failed look while waiting for a package only means "not yet". In both, `distTag`, which keeps a beta away from `latest`, has no test. Two comments of its workflows, corrected here the same day, may be wrong there too.
- [ ] Node 20, the oldest one promised, gets no more fixes since April 2026: decide whether the packages still promise it when they leave the beta. It changes the ruleset of `main`, and concerns starmap.
- [ ] Before leaving the beta, rename `ih-setting`, the line of a `Switch`, or `ih-set`, the component `Setting`: the two names mislead.
- [ ] On a real iPhone: the notch and the home bar around each bar, the `Drawer` and the `Toast`, upright and on its side, and that Safari does not zoom in on a field. The site asks for the whole screen, `viewport-fit=cover`, so its pages and its examples will do.
- [ ] The app that asked for the phone drops what it wrote by hand once the next beta is on npm. For the size of the text in its fields, the beta 4 is enough.
- [ ] Decide what a `DateField` left with a part erased gives: the last whole date, as React Aria does now, or `null`, as a date field of the browser.
- [ ] The corrections of 2026-12-26 are on npm since `0.1.0-beta.4`: starmap puts a `Combobox` back on its home page, and drops its copies: every component it asked for is here, with a search for its docs, `CommandPalette`, that it does not have yet. Its `index.html` then reads `ih-theme`, like this site: until then, dark or light is chosen on each of the two.
- [ ] Move Orbit to `@industrieh/ui-react`.
- [ ] Draw the Releases page of Orbit.
- [ ] Try the components in a real Tauri window.
- [ ] Go through the site with a screen reader, VoiceOver and NVDA, then in Safari and in Firefox.
- [ ] Decide whether the checks made in a browser (focus, contrast, size of the targets) join the CI: it means Playwright as a dependency.
- [ ] Create `ui-native` with WargameApp. Its components then replace the "Phone" view of the site. HeroUI buttons keep their pill shape there: to be settled then.
- [ ] With `ui-native`: take `packages/ui-charts/src/core` out into a small package of its own. It imports nothing, not even React, but it ships in `ui-charts`: an app made with React Native that installs it would also download `ui-react`, for nothing. `ui-charts` then takes it from there.
- [ ] Publish the first version of `ui-charts` by hand: npm asks for a package to exist before it trusts a repository. Then make this repository its trusted publisher, less than two days before the next release that holds it. Both are at the top of `release.yml`. Before that, a release stops at `ui-charts`: `ui-styles` and `ui-react` are out, `ui-motion` and the site are not.
- [ ] calc40k leaves Recharts for `ui-charts`, once it is on npm.
- [ ] The charts on a real phone: a finger along a line, the speed of a long one, a `LiveChart` left on for a while. Then in Safari and in Firefox, and with a screen reader.
- [ ] Tell React Aria that the groups of a `ComboBox` break an app while it is being written, with React 19.2 or newer. Once it is corrected there, `Choices`, in `combobox.tsx`, can go.
- [ ] On a real phone: a row of a `SortableList` dragged by a finger, the `TabBar` above the home bar, a form in a `Dialog` above the keyboard.
- [ ] Decide whether the version in `packages/ui-react/package.json` counts in the fingerprint of the design system: each release says that claude.ai is behind, when nothing changed.

## 2027-01-01

### The charts of the native apps, for later

- **Request:** whether `ui-charts` has dependencies, then to write down what the answer showed, so that nobody forgets it.
- **Done:** a line in "To do". `ui-charts` depends on `@industrieh/ui-react`, and on React: no library of charts, nor of motion. Its `core` imports nothing, and only its package ties it to the rest. To be taken out when `ui-native` begins, not before: until then, nobody needs it alone.
- **Checked:** the tests of the repository and the format. Nothing changes in the packages: no changeset.

## 2026-12-30

### Charts of our own

- **Request:** nothing is published for now. A library of charts, made here, with the most useful ones: good-looking, animated, right on a phone, and thought for the native apps to come. The user answered four questions: bars, lines and areas, a whole in parts, tiny lines; sharp, with the theme deciding; an arrival, then values that glide; for games, for time, for live data and for thousands of points. Then, on a prototype: all of it as it is, with a small bubble on top of the reading above the chart.
- **Done:**
  - `@industrieh/ui-charts`, a new package: `BarChart`, `LineChart`, `LiveChart`, `PartsChart` and `Sparkline`. What they compute is in `src/core`, without React and without a browser, with an entry of its own;
  - `@industrieh/ui-react/kit`, for the words and the formats that our packages share;
  - two variables for the themes, `drop-shadow-chart` and `opacity-chart`, with their place in the theme editor;
  - the family "Charts" on the site, five pages and eleven examples, a part of "Get started", and a part of the guidelines and of [conventions.md](conventions.md);
  - the smoke test of the packages, two changesets, `minor`, and [the decisions](decisions.md#2026-12-30-the-charts-are-ours).
- **Corrected on the way:**
  - the identity colors 3 and 4 were the same for a colorblind reader in Glass, in Blade Runner and in the dark side of Zen. A test now measures every theme;
  - next to the prototype: the name of a limit hid the line under it, dates were missing below a chart on a phone, and a long number could push the chart down while it was read.
- **Checked:**
  - build, format, lint, types, and every test, twice for the charts and the components;
  - the packed packages, installed with npm in an empty project on Node 22, and rendered there without a browser;
  - in Chromium: the eleven examples at 1280px in dark and at 390px in light, then at 320px with violet, in Glass, with more contrast in light, and in the colors of the system. Some of them in Blade Runner. Nothing wider than its page;
  - a mouse, a simulated finger, and the keys on a `LineChart`: arrows, Page Down, Home, End;
  - the two new settings of the theme editor, where the usual light was said to be wrong: corrected;
  - the motion, picture by picture: bars into a curve, another period, a zoom in fifty thousand values, lying bars that grow, a live line.
- **Not checked:** a real phone, Safari, Firefox, a screen reader. The theme editor beyond its two new settings. The previews on claude.ai, after they were sent. calc40k itself.
- **claude.ai:** 16 files sent: the five charts, the guidelines, the two new variables and the styles. The previews of the charts were looked at before, in both themes.

### What calc40k asked for, but for its charts

- **Request:** the list of what calc40k needs to leave shadcn, seven parts that block it, seven more that matter and a few small ones. The charts wait: they will be a package of their own, like Motion. Then, while the work was going on: every component that is added or changed has to have its motion, for the apps that take `ui-motion`.
- **Done:**
  - four components: `TabBar`, `SortableList`, `Explain` and `SubNav`, each with its page or its part of one, its examples and its tests;
  - `Box`, `Section` and `ListRow` open and close; groups in `Select` and `Combobox`; a reason in `disabled` for `Segmented`, `Switch` and `Setting`; icons in `Segmented`, alone on a phone; a form in `Dialog`; the names of a wide `Table` stay; `accent` and `busy` for `Progress`; what is on in a `Menu`; `sticky` for `AppBar`; eight numbers in `Stats`; eleven icons;
  - `ui-motion` follows all of it: what opens, the rows that change place or are dragged, the mark of the two new navigations, the reason of a control that is off;
  - the guidelines, [conventions.md](conventions.md), the home sample of "Get started", the smoke test of the packages, two changesets, `minor`, and [the decisions](decisions.md#2026-12-30-what-an-app-with-many-settings-was-missing).
- **Not taken from the list:** the bar with three parts, for the steps of an attack, that waits for the charts. The language and "Calculate automatically" can go in a `Menu` now, but the guidelines send them to a `Drawer` past two or three options.
- **Corrected on the way:**
  - a `Combobox` with groups broke an app while it was being written, as soon as a search began. The tests now run with what React measures in a browser: it fails without the correction;
  - a row of a `SortableList` could not be dropped at the last place. A test found it;
  - two bars at the same edge gave their room one over the other;
  - a line was drawn twice between a `Setting` and a `Section`.
- **Checked:**
  - build, format, lint, types, and every test, twice for the components. The packed packages, installed with npm in an empty project on Node 22, and rendered there without a browser;
  - in Chromium: the new examples at 390px, dark and light, and at 1100px, with bone and with violet, then a page made for this, like one of calc40k, in French, at 320, 390 and 1100px, in the three themes to import, with more contrast and in the colors of the system. Nothing wider than its page;
  - with the keyboard, on that page: Tab and Shift+Tab through a hundred stops at three sizes, nothing under a bar; the rows moved with the arrows; a form filled and sent, with a `Combobox` in it;
  - a row dragged with a mouse and with a simulated finger;
  - the motion, slowed down ten times, picture by picture: what opens and closes, the rows, the drag, the mark, the reasons, the form;
  - the 106 examples of before, at 390px in dark and at 1280px in light, compared with the last commit: the same, but for the wide table, which is meant to change.
- **Not checked:** a real phone, so neither the touch of a finger nor the keyboard over a form. Safari and Firefox. A screen reader. calc40k itself. The previews on claude.ai, after they were sent.
- **claude.ai:** 56 files sent, with the four new components, the guidelines and every page that changed. The previews of twelve components were looked at before, in both themes.

### Zen takes the accents

- **Request:** can Zen offer several accent colors?
- **Done:**
  - the five accents go over Zen, as over the default theme. An app could already import one after the theme: nothing changes in the packages but what the files say. The site let nobody choose one, it does now, and calls the color of the theme "Indigo". [The decision](decisions.md#2026-12-30-zen-takes-the-accents);
  - a test measures each accent on each theme, and compares with the list of the site, `apps/web/src/theme/accented.ts`;
  - on the home page, in "Make it yours": the themes are on two columns, now that there are four, and the small pictures of Glass and Blade Runner keep their own color when an accent is chosen, as the themes do.
- **Checked:** format, lint, types, build, and the tests of the repository. In Edge, at 1280px: "Make it yours" in Zen with its own color and each accent, dark and light, then in Glass and in the default theme.
- **Not checked:** the other pages with an accent. At 390px, only teal was looked at, in dark.

### Zen, darker

- **Request:** the dark side of Zen a touch darker, then darker again, after the user looked at it each time.
- **Done:** every dark surface of `themes/zen.css` goes down together, in two steps, with its lines, buttons and the backgrounds of the states. The page goes from `#1b2027` to `#161a20`, then `#0f1317`, a box from `#232a33` to `#1d232b`, then `#161b21`. The texts and the indigo do not move, nor does the light side, except the `screen` box, dark in both. [The decision](decisions.md#2026-12-30-the-slate-of-zen-is-darker).
- **Checked:** the format, the build, and the tests of the repository, with the contrasts: none is low. In Edge, in dark: the home page at 390 and 1440px, the app of the theme editor with its `Dialog`, `Board`. In light: the app of the theme editor.
- **Not checked:** what was not on the first day. The user approved the result.

## 2026-12-28

### Zen, a theme for work

- **Request:** a theme in the manner of GitHub, for work software, very easy on the eye, that makes people want to work. Its name is Zen.
- **Done:**
  - `themes/zen.css`: slate or white surfaces, thin lines, small corners, the font of the computer, and an indigo as the only color. No new token;
  - the READMEs, the page Start, the smoke test of the packages, a changeset, `minor`, and [the decisions](decisions.md#2026-12-28-zen-the-theme-for-work).
- **Checked:**
  - the contrasts of the theme, both sides, by the tests: none is low;
  - build, format, lint, types, and the tests of the repository and of the three packages;
  - in Edge, dark and light: the home page at 390 and 1440px, the app of the theme editor with its `Drawer` and its `Dialog`, `Board` and `CodeBlock`.
- **Not checked:** the smoke test of the packages, with its new line, which the CI runs. Safari, Firefox, a Mac and its font, a real phone, the pages of the components one by one.
- **claude.ai:** nothing to send, it does not show the themes to import. `bun run design-system --status` says that it is up to date.

### Blade Runner, in neon

- **Request:** work on the theme Blade Runner again, even if everything has to change. A neon, futuristic theme, from four pictures: a pink hologram over a city at night, a huge pink sun behind two silhouettes, a dark street with its signs, orange and pink mirrored by a wet ground.
- **Done:**
  - `themes/blade-runner.css`, written again whole: pink, cyan and a cream text, round buttons, boxes lit in pink from above and in cyan from below. Behind the page, two soft lights and nothing else;
  - three tokens, `shadow-action`, `shadow-current` and `text-shadow-title`, that do nothing in the default theme. The editor has a ready-made light for each;
  - the READMEs, the page Start, the guidelines, a changeset, `minor`, and [the decisions](decisions.md#2026-12-28-blade-runner-is-a-neon-theme).
- **Turned down by the user:** the first background, a street with a huge pink sun, buildings, signs, lit windows, rain and a wet ground, "too busy". Two simpler ones were compared, the sun alone and two lights without a shape. The second one was kept.
- **Checked:**
  - the contrasts of the theme, both sides, by the tests: none is low;
  - format, lint, types, and the tests of the repository and of the three packages;
  - in Edge, with the first background: the home page at 390, 1280, 1440 and 1600px, the overview at 2200px, an open list and the palette. The thirteen pages whose style changed, in Blade Runner dark and light and in the default theme at 1280px, in Blade Runner at 390px. Nothing wider than its page, and the default theme looks the same;
  - in Edge, with the final one: the home page, dark and light, at 390 and 1440px, `Button`, `Prose` and `Callout`.
- **Not checked:** Safari, Firefox, a real phone, a screen reader, the speed of the scrolling, the "Phone" switch, the default theme in light and with another accent. The font, Bahnschrift, is only on Windows, as before.
- **claude.ai:** updated once the user approved the look: the three tokens, the sentence of the guidelines and the styles, four files. The rest was already the same as `main`. The previews of six components were looked at before, in both themes. The page of claude.ai itself was not opened.

### What an app made for the phone was missing

- **Request:** ten things that an app used on a phone first wrote by hand on top of the beta 4. Five corrections: a `Drawer` as wide as the phone, the notch and the home bar, 16px in the fields, `Stats` without a frame, a table that scrolls anywhere. Five additions: a row that does something, a choice in a list, the bar at the top of a screen, the one at the bottom, the steps of a task. The names were suggestions. Out of scope: what lays out a page, and what belongs to one game.
- **Done:**
  - `RadioGroup`, `ScreenBar`, `ActionBar`, `StepNav` and `Table`, each with its page or its part of one, its examples and its tests. `ListRow` takes `onSelect` and `selected`, `Stats` takes `variant="plain"`;
  - the `Drawer`, 100% wide up to 600px, and the safe areas of the phone in every component that touches an edge. The site and the READMEs say how an app asks for them;
  - the phone of the site opens a ticket by its row instead of a button "Open";
  - "On a phone", a new part of the guidelines, the new habits in [conventions.md](conventions.md), the choices in [the decisions](decisions.md#2026-12-28-what-an-app-made-for-the-phone-was-missing), a changeset, `minor`, and the new components in the smoke test of the packages.
- **Already there:** the 16px of the fields under a finger, since the beta 4. Nothing kept them, a test does now.
- **Corrected on the way:**
  - reached with Tab, a button went under the `SaveBar`: 27 out of 40 at 390px, 24 at 1280px, now none. A rule for the focus ring, written later, weighed more than the one of the bar;
  - a `Toast` covered the buttons of the `SaveBar`;
  - in a `ListRow` with an `href`, a press next to the button on the right opened the link;
  - the focus was lost when the way back of a bar, or a whole `ActionBar`, left the page;
  - on claude.ai, the frame of a preview grows with what it holds: an example as tall as the window would have made it grow up to its limit. Seen before it was sent.
- **Checked:**
  - `bun run check`. Twelve of the corrections were taken away, one at a time: each one fails a test. The packed packages, installed with npm in an empty project on Node 24, and rendered there without a browser;
  - in Edge: the new examples at 320, 390 and 1280px, in both themes, bone and violet, then in the two themes to import, with more contrast, and in the colors of the system. No error, nothing wider than its page. Their pages on the site, on a computer and in the "Phone" view;
  - with the keyboard: the rows, the arrows of `RadioGroup`, the table that scrolls, a whole task from a step to the next and back, Tab and Shift+Tab through forty buttons between the bars;
  - the notch and the home bar, simulated by Edge, upright and on the side, on each component that touches an edge;
  - the 97 examples of before, at 390 and 1280px, compared with the ones of the last commit: the same pictures, but for one `Toast` whose difference cannot be seen;
  - claude.ai: 103 files sent, with the five new components, the guidelines and every page that changed. The previews of twelve components were looked at before, in both themes, in a frame that grows like the one there.
- **Not checked:** a real iPhone and the iOS simulator, so neither the real notch nor the zoom of Safari on a field. Safari and Firefox. A screen reader. The previews on claude.ai itself, after they were sent.

### Motion on the home page of the site

- **Request:** the home page should mention motion.
- **Done:** a part, "It moves, if you want it to", after the live components: what the package does, its install command, a link to its part of "Get started", and next to them the same sample as there, without its `Accordion`. Its switch stops and starts the motion of the whole site.
- **Checked:** in Chrome, on the built site: the list sorted, a row removed and put back, the switch, the link, no error. Pictures in dark with bone at 1280px, in light with violet at 1280 and 390px. At 320, 390, 820 and 1024px, nothing is wider than the page. Format, lint, types and the 92 tests of `tests/`.
- **Not checked:** Safari, Firefox, a real phone, a screen reader.
- **Also:** `ui-motion` `0.1.0-beta.0` is on npm, published by the user from their computer, then the site updated. The three packages installed from npm in an empty project pass the smoke test on Node 24.

### The components move, for the apps that want it

- **Request:** pleasant and smooth motion for every interaction, with the right times, that an app does not have to take: an extension. First a study of the libraries, then the user chooses.
- **Done:**
  - the study, then a page that compares three versions of the same screen: the CSS alone, the CSS and Motion, the CSS and AutoAnimate. **The user chose the CSS and Motion**;
  - `packages/ui-motion`, a third package: `UiMotion`, one component to put in the app, and `styles.css`. Nothing changed in `ui-react` nor in `ui-styles`: it watches what the components write in the page, and moves it from outside. What moves, and how long it takes, is in [its README](../packages/ui-motion/README.md);
  - on the site, a part of "Get started" to install it, with everything that moves in one box, and a switch to see the site without it. The same switch is in "Display", where the bar has no room. The phones of the site and the theme editor move too;
  - the rule on motion of the guidelines, the pages on how to write a component, the READMEs, the smoke test of the packages, a changeset;
  - claude.ai: the two lines of the guidelines on motion. The components and their previews are the same files as before.
- **What differs from the page that was compared:** of Motion, only the springs are used, so the package weighs about 7 kB instead of 64, compressed, for the same look. The browser plays everything else. A `Drawer` does not close with a swipe.
- **Corrected on the way:** two rows that crossed were read one through the other; the button of a `SideNav` on a phone was taken for a choice that was on.
- **Checked:**
  - 20 tests, run twice, as an app online and in strict mode. Nine things were broken on purpose, one at a time: each one fails a test. Another test looks for every class that the package names in the styles of the components;
  - `bun run check`; the packed packages installed with npm in an empty project, on Node 24; `changeset version` in a copy, which gives `0.1.0-beta.0`;
  - the built site, in Chrome and in Firefox, each move read frame by frame: a dialog, a panel, a message, a menu, an `Accordion`, a list sorted, a row removed and put back, a card moved. In Chrome also `CommandPalette`, `SaveBar`, `Tabs`, `AppBar`, `SideNav`, a card dropped, a list sorted twice in a row, 390px wide, and without motion when the computer asks for it. The focus comes back to the button, nothing stays in the page, no error in the console;
  - pictures of the new part, in the dark theme with the bone accent and in the light one with violet, still and in the middle of a move.
- **Not checked:** Safari, a real phone, a screen reader, an app that is not this site. `bun run release:dry-run` was not run.
- **Seen before the pull request:** `0.1.0-beta.4` is on npm, released by the user the same day. In the log of the run, npm took the identity of the workflow for both packages, without a token. The table and the list above follow.
- **Merged** the same day, in #34, with a green CI before and after. The "Version packages" pull request, #35, is left to the user.
- **claude.ai**, once merged: three files, for the commit they name and nothing else. The version of `ui-react` alone said that it was behind. The 142 other files are the ones already there, so no preview was looked at again.

## 2026-12-27

### The whole code since the beta 3, and one way to write a component

- **Request:** a complete review of the project, above all of what changed since the beta 3, every problem corrected, the code improved where it needs it, and the patterns that repeat written down, so that Claude keeps the same habits for each new component.
- **Done:**
  - [conventions.md](conventions.md): how a component is written, what several of them share, what one owes to an app, what to try in a narrow place. A star marks what a test, the linter or TypeScript refuses. `CLAUDE.md` sends there, and `tests/conventions.test.ts` keeps seven of these habits;
  - every source file that changed since the beta 3 was read, then the rest of `ui-react`. What was wrong is below. What a test can see has one, which failed on the code of before;
  - what was written twice is written once: `useModal` for `Dialog` and `CommandPalette`, the search of the package for the two lists of the site, the steps of the theme editor, what the browser keeps;
  - new tests for every style at once: a corner, a shadow or a font that does not follow the theme, a `:hover` that stays under a finger, a phone or a wish of the reader handled outside of the last four files, a mark that high contrast colors hide;
  - a changeset, `patch`, for what the beta 3 already had. The ones of `Prose` and of `Callout`, not on npm yet, were completed. The choices are in [the decisions](decisions.md#2026-12-27-what-the-review-since-the-beta-3-settled).
- **Corrected in the components:**
  - `Combobox`: reached with Tab from out of the window, its list closed at once. A name with a printed apostrophe or with tied letters was not found;
  - `TableOfContents`: no part was ever the current one when `<body>` has an `overflow`, and the one that was chosen lost its mark after a smooth scroll. With high contrast colors, its line was like the others;
  - `CommandPalette`: on a phone, its button kept the width given for a computer. A row without a group seemed to be in the group above it;
  - `Prose`: what is in a list or in a quote had no look, a code, a table or a picture, and neither had an `h5`, an `h6` or a list of things to do. Nor a list or a code in a `Callout`;
  - `CodeBlock`: "Copied" stayed when the code became another one. Six kinds of files, `jsonc` and `cjs` among them, had no color, and in `PORT=3000 bun run dev` the color was on `PORT=3000`;
  - long words: in `Accordion`, `Toast`, `Footer`, `PropsTable`, and a long number in `Figure` on a phone;
  - next to a `wide` `Page`, in a window wider than 1800px, `AppBar` and `Footer` went to the edges;
  - `Horizon` in a window of 780 to 1180px: choosing a day moved all that is in its `Box` up, by as much as 11px, and left it there. A ray crossed the words of the `Figure` above it. `Stats` moved too, by 1px on a phone;
  - corners that stayed round in a theme where all are square: `Code`, the ring of a `Dial`, of a value of `Horizon` and of a link in a text.
- **Corrected on the site:** "kbd", "ListRow" and "date field" found nothing in the list of the components. The home page counted 54 of them, without the ones of `docs`: there are 65. In the theme editor, the "Undo" of a message brought back the last step in place of the theme it had just replaced, the same link did not open twice, and two actions were offered on a theme with nothing changed.
- **Corrected on the way**, in this very change: without React, `Figure` lost its size, and with a number that is still missing it broke the page. Two figures of the decisions were wrong, and are now measured.
- **Corrected around them:**
  - the smoke test loads the three stylesheets it had forgotten, `theme.css` and the two themes, and a test asks for every one;
  - a test of `CommandPalette` sometimes failed on a busy computer: it read what an earlier one had announced;
  - on claude.ai, a link of `method.md` had the `\` of Windows, where it was built.
- **Checked, in Chrome:**
  - the pages of the 24 components that changed, next to their props: on a computer in dark, on a phone in light. Three of them on a tablet too;
  - the built site, 55 pages at 320, 390, 820, 1280 and 1920px: nothing goes out of the window, no text is cut, no error. At seven or eight widths from 320 to 1600px, no words are over other words, and the focus moves nothing in a box;
  - axe on these pages, colors included, in the three themes, dark and light: no contrast is too low. The rest of what it says comes from examples that stand in a page: a second bar with the same name, a title that starts at level 3. Or from the key written on the button of a search, which screen readers get another way;
  - six of these components with the violet accent, in Blade Runner and in Glass, with the ring of the keyboard;
  - `Accordion`, `Footer`, `PropsTable` and `AppBar`, before and after, at 320, 390 and 560px. `Combobox` reached with Tab, with smooth scrolls and without. The two dialogs, and the whole theme editor.
- **Checked elsewhere:** the pages of these 24 components read again next to the code, and signed. The two packages, packed then installed by npm in an empty project, draw the components on a server. Format, lint, types, both builds and tests, on Linux: 92 in `tests/`, 3,383 in `ui-styles`, 1,477 in `ui-react` (1 skipped).
- **Not checked:** Safari, Firefox, a real phone, a screen reader, a real app drawn on a server. The link of `method.md` was tried with the paths that Windows gives, not on Windows.
- **claude.ai:** updated, in two times, seventeen files changed: the bundle with its styles and its types, the page of eight components, the preview of two, a link of the method, and the commit in the others. The version online was the last one sent from here. Read back, its 145 files are the ones built here. The 66 previews ran in both themes without an error, and eleven of them were looked at. The page itself was not opened on claude.ai.

## 2026-12-26

### CommandPalette

- **Request:** the last one of [the components for a site of docs](decisions.md#2026-12-26-the-components-for-a-site-of-docs-and-their-order), once the fourth set was merged. starmap has no search in its docs yet.
- **Done:**
  - in `@industrieh/ui-react`: `CommandPalette`, its button, its key and its list. One page on the site, three examples, a drawing, a changeset, `minor`;
  - the search itself in `lib/search.ts`, not exported, and the key in `lib/keys.ts`;
  - the site uses it, in its bar: the pages first, then their parts, the examples and the props once something is typed. The titles of these parts are now in `site/pages.ts`, for the pages and the search, and a test checks that each one is on its page;
  - the guidelines, the pages of five other components and the test of the installed packages follow. The choices are in [the decisions](decisions.md#2026-12-26-commandpalette).
- **Corrected on the way**, seen in a browser: no row was chosen when a letter did not change the list, nor after a text that was pasted or erased, where Enter did nothing; Enter opened the palette again through its button; after a page opened in a new tab, the arrows no longer moved in the list; the first title of the list stayed hidden when going back up; the text of the button was cut in Blade Runner.
- **Checked, in Chrome:**
  - the page of the component, four others of the site and the open palette: dark and light, bone and violet, 1280px, 390px and the "Phone" switch, then Glass and Blade Runner. No error, nothing wider than the page;
  - every key of its page, a click outside, a selection dragged out of the field, the mouse on a row, a page in a new tab, Enter right after a letter, over an open `Menu`, over an open `Drawer`, which stays open, and a link to the part already shown;
  - with a finger at 390px, where the rows, the button and the cross are 44px high, and at 320px;
  - with the words in French, and with an app that answers late: the last answer stays until the next one;
  - most of it on the site once built, not only while developing. There, 32ms at most from a letter to the new list, with every page and part of the site to search.
- **Checked elsewhere:** the page read again next to the code, and signed. The two packages, packed then installed by npm in an empty project, draw it on a server. Format, lint, types, both builds and tests, on Windows: 80 in `tests/`, 3,303 in `ui-styles`, 1,448 in `ui-react` (1 skipped).
- **Not checked:** Safari, Firefox, a real phone, whose keyboard covers a part of the list, a Mac and its Cmd K, a screen reader, a real app drawn on a server.
- **claude.ai:** updated, ten files changed and two new ones, `preview.html` and `README.md` for `CommandPalette`. The version online was the last one sent from here. Read back, its 145 files are the ones built here. The previews of six components ran in both themes without an error, and the ones of `CommandPalette`, closed and open, and `AppBar` were looked at. The page itself was not opened on claude.ai.

### SideNav on a phone, ThemeSwitch and Footer

- **Request:** the fourth set of [the components for a site of docs](decisions.md#2026-12-26-the-components-for-a-site-of-docs-and-their-order), once the third one was merged.
- **Done:**
  - in `@industrieh/ui-react`: `SideNav` becomes a box to open where there is no room for a column, `ThemeSwitch` and `Footer` are new. Two pages on the site, five examples, two drawings, a changeset, `minor`;
  - `Fold`, not exported, for what `SideNav` and `TableOfContents` share, and `useTheme` in `lib/theme.ts`;
  - the site uses the three. The list of the components on a phone was a `Select`, a second list to keep. Its theme is now kept under `ih-theme`, and a choice made before is still read;
  - "Get started" has a part on dark or light, with the script for the first paint. A test ties its lines, and the ones of the site, to the package;
  - the guidelines, the two READMEs and the test of the installed packages follow. The choices are in [the decisions](decisions.md#2026-12-26-sidenav-on-a-phone-themeswitch-and-footer).
- **Corrected on the way**, seen in a browser: the open list touched its button, in `TableOfContents` too; `Footer` was not lined up with the page on a phone.
- **Checked, in Chrome:**
  - the pages of the three, `TableOfContents`, `AppBar`, `Page`, the overview and "Get started": dark and light, bone and violet, 1280px, 390px and the "Phone" switch. No error, nothing wider than the page. The pages of the three in Glass and Blade Runner too;
  - at 390px, the list of the components: it opens on the current page, its lines are 44px high, a tap or Enter closes it and the title of the new page has the focus. In the example, where nobody moves the reader, the box has it;
  - `SideNav` in columns of 200, 280 and 281px, in an `auto` column, in a row, alone, and written by hand without the new classes;
  - dark or light: two switches and two tabs that follow each other, a reload, a choice made on the site before this version;
  - `Footer` lined up with the page at 390, 1280 and 2200px, and at the bottom of the window under a short page.
- **Checked elsewhere:** six pages read again next to the code, and signed: `AppBar`, `Footer`, `Page`, `SideNav`, `TableOfContents` and `ThemeSwitch`. The two packages, packed then installed by npm in an empty project, draw the three components on a server, and a test lets React take over a `ThemeSwitch` drawn that way. Format, lint, types, both builds and tests, on Windows: 79 in `tests/`, 3,303 in `ui-styles`, 1,363 in `ui-react` (1 skipped).
- **Not checked:** Safari, Firefox, a real phone, a screen reader, a real app drawn on a server.
- **claude.ai:** updated, twelve files changed and four new ones, `preview.html` and `README.md` for `Footer` and `ThemeSwitch`. The version online was the last one sent from here. Read back, its 143 files are the ones built here. The previews of eight components ran in both themes without an error, and four of these pictures were looked at. The page itself was not opened on claude.ai.

### Steps, Preview and Pager

- **Request:** the third set of [the components for a site of docs](decisions.md#2026-12-26-the-components-for-a-site-of-docs-and-their-order), once the second one was merged.
- **Done:**
  - in `@industrieh/ui-react/docs`: `Steps` with `Step`, `Preview` and `Pager`. Three pages on the site, seven examples, three drawings, a changeset, `minor`;
  - the site uses them: the four steps to get started, the frame of every example, the links to the next component;
  - the guidelines, the README of `ui-react` and the test of the installed packages follow. The choices are in [the decisions](decisions.md#2026-12-26-steps-preview-and-pager).
- **Corrected on the way**, seen in a browser: `Steps` and `Preview` lost the space above them in a `Prose`; a very long word went out of its button in `Pager`; a code was too close to the title of its step.
- **Checked, in Chrome:**
  - the three pages, the overview, `Button` and "Get started": dark and light, bone and violet, 1280px, 390px and the "Phone" switch. No error, nothing wider than the page. The three pages in Glass and Blade Runner too.
  - eleven steps, titles of 60 letters in one word, a part of a table of contents that leads to a step: the focus goes to its title;
  - a page made from MDX without Tailwind, at 900px and at 390px, with a list, a code and a preview in a step: the spaces between the blocks were measured.
- **Checked elsewhere:** six pages read again next to the code, and signed: `Code`, `Pager`, `Preview`, `PropsTable`, `Prose` and `Steps`. The two packages, packed then installed by npm in an empty project, draw the three components on a server. In the tree Chrome gives to a screen reader, `Steps` is a list, and each of its items has its number, then its title. Format, lint, types, both builds and tests, on Windows: 78 in `tests/`, 3,303 in `ui-styles`, 1,312 in `ui-react` (1 skipped).
- **Not checked:** Safari, where the list has to stay a list without its own numbers, Firefox, a real phone, a screen reader.
- **claude.ai:** updated, seven files changed and eight new ones, `preview.html` and `README.md` for `Steps`, `Step`, `Preview` and `Pager`. The version online was the last one sent from here. Read back, its 139 files are the ones built here. The previews of seven components ran in both themes without an error, and four of these pictures were looked at. The page itself was not opened on claude.ai.

### Prose, TableOfContents and PropsTable

- **Request:** the second set of [the components for a site of docs](decisions.md#2026-12-26-the-components-for-a-site-of-docs-and-their-order), once the first one was merged.
- **Done:**
  - in `@industrieh/ui-react/docs`: `Prose`, with `Heading` and `Code`, `TableOfContents` and `PropsTable`. Three pages on the site, six examples, three drawings, a changeset, `minor`;
  - a sixth size of text, `article-title`, 40px. The guidelines say when, and how a page to read is made;
  - the site shows its props with `PropsTable`. The columns are now called Name, Type, Default and Description, in French too;
  - `useSectionLink` and `useCurrentSection` in `lib/sections.ts`. `opensElsewhere` went from `Link` to `lib/navigate.ts`, for both;
  - the choices are in [the decisions](decisions.md#2026-12-26-prose-tableofcontents-and-propstable-a-whole-page-of-docs).
- **Corrected on the way**, all seen in a browser: the table of contents started lower than the title beside it; on a very tall window, the current part was one too far; a `---` before a title, common in Markdown, gave two lines.
- **Checked, in Chrome:**
  - the three pages, the overview, `Button` and the sizes of text: dark and light, bone and violet, 1280px, 390px and the "Phone" switch. No error, nothing wider than the page. The three pages in Glass and Blade Runner too;
  - a page of twelve parts, in the page and in a box that scrolls: each part gets its turn on the way down, a click on any of them makes it current, the wheel then changes it, Enter then Tab goes on from its title. At 390px the box opens, its lines are 44px high, and it closes once a part is chosen;
  - the two packages, packed then installed by npm in an empty project, without Tailwind: they draw on a server, on Node 24. There, the same text through MDX and as HTML, in both themes: lists in lists, a table, a quote, a code.
- **Checked elsewhere:** five pages read again next to the code, and signed. Format, lint, types, both builds and tests, on Windows, on top of `main` with the themes of the site: 78 in `tests/`, 3,303 in `ui-styles`, 1,272 in `ui-react` (1 skipped).
- **To know:** on Blade Runner, the drawing of the background passes behind the table of contents, as it does behind any text laid on the page. A site of docs with this theme puts it in a `Box`.
- **Not checked:** Safari, Firefox, a real phone, a screen reader, a page with a bar that stays at the top: the titles leave 24px above them, the app has to give more with `scroll-margin-top`.
- **claude.ai:** updated, nine files changed and ten new ones, `Prose`, `Heading`, `Code`, `TableOfContents` and `PropsTable`. The live version was the last one sent. The previews of seven components were run in both themes, and four looked at. Its real page was not opened.

### The site wears the themes to import

- **Request:** choose a theme for the whole site on the fly, next to the accent and to dark or light, and check that it can be used on a phone. In a new branch.
- **Done:**
  - "Theme" in the bar: Default, Blade Runner, Glass. Kept for the next visit, followed by the phone frames, and there from the first paint. The list is the files of `packages/ui-styles/themes`: a new one shows by itself, in the editor too, now in alphabetical order;
  - below 1024px, the button "Display" opens a Drawer with the four settings, each with its name and its current value. It was a menu, which only listed what was not chosen, and would have had eleven lines;
  - on the home page, "Make it yours" has a card per theme, and "Dark or light" is no longer called "Theme";
  - with a theme to import, the accent is the one of the theme: [why](decisions.md#2026-12-26-the-site-wears-the-themes-to-import);
  - with a theme, the list of the components has a box behind it: the lit windows of Blade Runner crossed its words. The sticky bar of the editor shows the background of the page.
- **Corrected on the way:** the preview of the editor gave the radii, the shadows and the fonts of a theme to the components, not to the Tailwind classes such as `rounded-block`.
- **Checked, in Chrome:**
  - seven pages in the three themes, dark and light, at 1280px; Blade Runner and the default theme at 320px, Glass at 390px: no error, nothing wider than the page;
  - the panel with a finger at 320, 390 and 768px: opens, chooses, closes, gives the focus back, and the choice is there after a reload;
  - the bar with the keyboard at 1024px, on one row, and the focus stays on the list after a choice;
  - on the built site: the background before any script of React, the phone frames, the preview of the editor, which stays apart, an accent found again after a theme, and the high contrast colors, which win;
  - format, lint, types, build, and tests, on top of `Link`, `CodeBlock` and `Callout`, whose pages were looked at too: 78 in `tests/`, 3,303 in `ui-styles`, 1,223 in `ui-react` (1 skipped).
- **Not checked:** Safari, Firefox, a real phone, a screen reader.
- **claude.ai:** nothing to send, the command says it is up to date. No changeset: only the site changes.

### Link, CodeBlock and Callout

- **Request:** the first of [the components for a site of docs](decisions.md#2026-12-26-the-components-for-a-site-of-docs-and-their-order), after the corrections asked by starmap were merged.
- **Done:**
  - `Link`, which the components already used, is exported. The icons `play`, `github`, `link`, `menu`, `book` and `arrow-left` are drawn;
  - a new entry, `@industrieh/ui-react/docs`, with `CodeBlock` and `Callout`, and `sugar-high` as a dependency. It is in the types, the site, the test of the installed packages and the copy on claude.ai;
  - the site uses `CodeBlock` everywhere, and lost its own `Code`, its colors and its button to copy;
  - the guidelines have a part for a page to read, and the READMEs, `CLAUDE.md` and `component-docs.md` say where a component of docs goes. A changeset, `minor`;
  - the choices are in [the decisions](decisions.md#2026-12-26-link-codeblock-and-callout-the-first-of-the-components-for-docs).
- **Corrected on the way:** an `Icon` in a paragraph or in a link went to a line of its own. Seen on the picture of the new page of `Link`, and now a test. The icons of 41 pages were looked at first: about twenty places count on the block, so only these two change.
- **Checked:**
  - in Chrome, fourteen pages, dark and light, bone and violet, 1280px, 390px and the "Phone" switch, then the home page and the theme editor: no error, nothing wider than the page;
  - copying, for real, from a `CodeBlock` and from the theme editor: the clipboard holds the text, and the button says "Copied". A refused or missing clipboard is a test;
  - the keyboard at 390px: Tab goes from the button to a code that scrolls, and the arrows move it. At 1280px, nothing scrolls, and Tab does not stop on the code;
  - the two packages, packed then installed by npm in an empty project: `/docs` loads and draws on a server, on Node 24;
  - ten pages read again next to the code, and signed;
  - format, lint, types, both builds and tests, on Windows: 75 in `tests/`, 3,303 in `ui-styles`, 1,223 in `ui-react` (1 skipped).
- **To know:** bringing `main` in with `git merge --autostash` put back three files that this change deletes. The types failed on it, and they were deleted again.
- **Not checked:** Safari, Firefox, a real phone, a screen reader, `CodeBlock` with a code of several thousand lines.
- **claude.ai:** updated, ten files changed and six new ones, `Link`, `CodeBlock` and `Callout`. The live version was compared with the last one sent before building. The previews of seven components were run in both themes, and five looked at. Its real page was not opened.

### The theme is called Blade Runner

- **Request:** keep "Blade Runner" for the name of the theme, without the year. The two themes to import are Glass and Blade Runner.
- **Done:** `themes/blade-runner-2042.css` is now `themes/blade-runner.css`, and the editor, the page Start, the READMEs and the changeset say so. The entries below keep the name of that time.
- **Checked:**
  - on npm, the last version is `0.1.0-beta.3`, without a theme: nobody imports the former name;
  - in Chrome, "Start from" lists Default, Glass and Blade Runner, and both change the preview;
  - format, lint, types and tests: 76 in `tests/`, 3,303 in `ui-styles`, 1,161 in `ui-react` (1 skipped).
- **claude.ai:** nothing to send, the command says it is up to date.

### What starmap found: lists that close, and three looks

- **Request:** correct five defects met while the site of starmap was made again with `0.1.0-beta.3`, with a test or an example for each. Then propose an order for the components that starmap had to write itself, before writing any.
- **Corrected:**
  - the list of a `Combobox` closed as soon as it opened, when the page can scroll and the current choice is further down than what the list shows. Seen on the untouched code, it was wider than reported: it also closed on the way down with the arrows, with Page Down, and with a finger. In a `Select`, the current choice was just below the edge;
  - what was typed in a `Combobox` went after the text of the last choice, "Choice 0230". That text is now selected when the reader opens the list, by coming to the field or with the button;
  - in the light theme, what opens from a `Box screen` or from a `Launch` was light. It has the theme of the place it opens from: `Select`, `Combobox`, `DateField`, `Menu`, `Tooltip`, and any part of an app with its own `data-theme`;
  - on a phone, `Stats` cut "Dependencies" in two. A word that does not fit next to its icon now goes below it;
  - on the development server, the site was white for a moment before its styles came. `index.html` says dark or light by itself.
- **Also changed on the way:** Page Up and Page Down go by what a list shows at once, in `Select`, `Combobox` and `Menu`. They went to its end, or closed it. The pages of the lists say it.
- **Tests and examples:** three tests in `components.test.tsx`, one of them for six ways to open something, and one in `site.test.ts`. The tests of the first three fail on the code of the day before. jsdom has no layout, so `Stats` has an example and no test. Three examples: a `Combobox` with a choice already, a dashboard screen with a `Select`, long names in `Stats`. The pages of the six components were read again, and signed.
- **Checked:**
  - in Chrome, on a small app built with the packages, before then after: opening by a click, the button, Tab, the arrows and a finger, in a page, in a `Dialog`, at 390px, and in `StrictMode`; what is typed after each way to open;
  - the first color of the site on the development server, dark and light;
  - in the gallery, seven pages in five looks, dark and light, bone and violet, 1280px, 390px and the "Phone" switch: no error, nothing wider than the page, no name cut;
  - `bun run check` on Windows, on top of `main` with the theme Blade Runner 2042: 73 tests in `tests/`, 3,303 in `ui-styles`, 1,161 in `ui-react`.
- **Seen, and left:**
  - Tab to a `Combobox` that is out of the window, in "To do". Its cause is another one: the browser scrolls to the field, and a list closes when the page scrolls;
  - what is typed right after a choice, the field still having the focus, goes where the cursor is, as in any field;
  - in `Stats`, a word longer than its whole cell is still cut: the French word for "Downloads", 15 letters, at 375px.
- **To know:** `0.1.0-beta.4` now holds `ui-react` too, unlike what the entry on npm below says.
- **What starmap wrote on its side**, and could take from here: `CodeBlock`, `Prose` with a title between 24 and 56px, `TableOfContents`, `PropsTable`, `Callout`, `Steps`, `Pager`, `Footer`, `ThemeSwitch`, `SideNav` on a phone, `Link`, which exists and is not exported, `Preview`, and `CommandPalette`, that nobody has yet. The icons `play`, `github`, `link`, `menu`, `book` and `arrow-left`. The user approved [an order and three choices](decisions.md#2026-12-26-the-components-for-a-site-of-docs-and-their-order). Nothing is written yet.
- **claude.ai:** updated in two times. The first one, built before the theme Blade Runner 2042 was in this copy, put the former rules on themes back in its README for a minute and a half. Built again on top of `main` and sent: the 18 files that changed were read again there, the same as the ones built here. The previews of seven components were run in both themes, and four looked at. Its real page was not opened.
- **Not checked:** Safari, Firefox, a real phone, a screen reader, and what opens in the theme Blade Runner 2042, merged after the pictures were taken.

### Glass, a theme to import

- **Request:** a very clean and elegant glass, three proposals to choose from. Then the panels of the first one, without its background, "much too visible", on a light like the one of the third, without its line, which got in the way of reading. Then a pull request, merged once the tests pass.
- **Done:**
  - `@industrieh/ui-styles/themes/glass.css`, one file to import. The default theme does not move;
  - Glass in "Start from", in the Quick tab of the editor;
  - the page Start, the READMEs and a changeset;
  - why it is made this way is in [the decisions](decisions.md#2026-12-26-glass-a-second-theme-to-import).
- **Checked:**
  - in Chrome, a small app built by Vite with the packages and this theme: the 83 variables of the components are the same as in the preview of the editor, dark and light;
  - in the editor: the theme chosen, changed, undone, kept after a reload, back to the default one. Checks finds nothing to say;
  - a menu, a drawer and a dialog opened over it, dark and light;
  - the background alone at 1920px: two pixels next to each other are never more than 4 apart, out of 255. The horizon that was turned down had 32;
  - format, lint, types and tests: 75 in `tests/`, 3,303 in `ui-styles`, 1,135 in `ui-react`.
- **Not checked:** Safari, Firefox, a real phone, a screen reader.
- **claude.ai:** nothing to send, the command says it is up to date.

### Blade Runner 2042, a theme to import

- **Request:** after trying several styles, make one of them official, from the file that the editor wrote: a city in the rain when it is dark, a farm under a gray sky when it is light.
- **Done:**
  - `@industrieh/ui-styles/themes/blade-runner-2042.css`, one file to import. The default theme does not move;
  - "Start from" in the Quick tab of the editor: Default, or Blade Runner 2042;
  - Checks no longer takes a drawing of a few pixels for the background of the page;
  - the page Start, the READMEs, the guidelines and a changeset;
  - why it is made this way is in [the decisions](decisions.md#2026-12-26-blade-runner-2042-the-first-theme-next-to-the-default-one).
- **Corrected in the file that was asked:** its gray text was under 4.5 on 23% of the page in light and on 10% in dark. A weaker light behind the title, a lighter ash and thirteen values of texts and marks bring it to 0.4% at most on a computer and 1.4% on a phone: what is left is the tree, the tent, the car and the lit windows. The two versions were compared side by side at 1920px, the look is the same.
- **Checked:**
  - in Chrome, a small app built by Vite with the packages and this theme: the 83 variables of the components are the same as in the preview of the editor, dark and light;
  - in the editor: the theme chosen, changed, undone, kept after a reload, back to the default one. Checks finds nothing to say. No page wider than its window at 390px;
  - the contrasts, on the pixels of the page, at 390, 1440 and 1920px;
  - the scrolling, at 1920px on one computer: 8.3ms for a frame, 20.8ms at worst, against 4.2ms for a theme without an image;
  - format, lint, types and tests: 72 in `tests/`, 3,303 in `ui-styles`, 1,135 in `ui-react`.
- **Not checked:** Safari, Firefox, a real phone, a slower computer, a screen reader. The font of the theme, Bahnschrift, is only on Windows: macOS shows DIN Alternate, the others Barlow, not looked at.
- **claude.ai:** updated, the rules on themes in its README. Read again there. Nothing else changed.

### Publishing to npm without a token

- **Request:** a pull request that brings here the new way of publishing of starmap, and a guide for the steps to do by hand.
- **Done:**
  - `release.yml`: the job that publishes signs its identity (`id-token: write`) and no longer reads `NPM_TOKEN`. Node 24, and a clear failure if npm is too old;
  - `scripts/publish.ts`: Bun packs, npm sends the tarball that was checked. When a package is refused, the script says what went out before it. It waits until npm serves a package before going on, up to 10 minutes each;
  - the README, and the comments of `ci.yml` and `relock.ts`. Why is in [the decisions](decisions.md#2026-12-26-npm-trusts-the-release-workflow-without-a-token).
- **Kept from here:** when npm does not answer before publishing, nothing is published. starmap does not have it yet.
- **To know:** `0.1.0-beta.4` only holds `ui-styles`. A link made now for `ui-react` would be dropped by npm after 2 days.
- **Checked:**
  - on Windows, `bun run check`: 68 tests in `tests/`, 3,302 in `ui-styles`, 1,135 in `ui-react`;
  - both packages packed: `ui-react` asks for `ui-styles` `^0.1.0-beta.3`, no `workspace:` left;
  - parts of the script, one by one: a version that is on npm, one that is not, an npm that does not answer, and the wait with made-up answers, a failed one among them;
  - the check of the version of npm: 11.5.0 is refused, 11.5.1 and 11.21.3 pass;
  - the release `0.1.0-beta.2` of starmap, in its log on GitHub: npm accepted the identity of the run for both packages.
- **Not checked:** `scripts/publish.ts` as a whole, even with `--dry-run`: the settings of the repository keep Claude Code from running it. The exchange with npm, which only happens in a real release.
- **Taken off "To do", seen done on GitHub:** the ruleset of `main` in starmap, Node 26 required here and tried there, the `.gitattributes` of starmap.
- **claude.ai:** nothing to send, no component or token changed.

### The theme editor, as wide as the other pages

- **Request:** on a wide screen, the menu was stuck to the left on the page of the editor, unlike on every other page of the site.
- **Cause:** the page was `wide`. The bar then goes to the edges of the window, while the content of the page stops at 1800px, and the menu moved from one page to the other.
- **Done:** the editor has the width of the other pages. The preview is 812px wide there, enough for the two columns of its app.
- **Checked:** in Chrome, at 1280, 1920 and 2560px, the logo, the menu and the title are at the same place on the five pages of the site.
- **Not done:** in an app, `AppBar` and a `wide` `Page` still part from each other on a window wider than 1800px. In "To do".

### The theme editor

- **Request:** a full editor of themes on the site: every variable, light and dark, with a live preview on the components, on a computer and on a phone, the import and the export of a `theme.css`, a check of the contrasts and of the names, and a link to share a theme.
- **Done:**
  - a page, "Theme editor", at `#/theme`: Quick, Colors, Shapes, Checks and File on the left, an app that wears the theme on the right. Undo and redo, a draft kept for the next visit, copy, download, a link, start over;
  - Quick changes many variables at once: the main color, the tint of the grays, the roundness. Whatever is chosen, the default contrasts hold;
  - Checks measures every text and every mark on every background, transparent ones too, and can fix a color by making it darker or lighter;
  - `packages/ui-styles/contrast.json`: what has to be read on what. The tests of the colors and the editor read the same list;
  - links to it from Home, Start, Foundations and the README;
  - why it is made this way is in [the decisions](decisions.md#2026-12-26-the-theme-editor).
- **Corrected while trying it:** a tint chosen after the main color brought five contrasts just under what is asked. The main color now keeps a margin, and a test tries both together.
- **Checked:**
  - in Chrome, 1280, 1440 and 390px, the site dark and light, bone and violet: each tab, no page wider than its window; a file opened and pasted, the undo by the button and by the keys, a link opened in another browser session and one that holds nothing, the draft after a reload, the download and the copy, the same as the file shown; a wrong color, an unknown name, a rule outside `@theme`;
  - the three themes written for the previous entry, opened in the editor. For each, the preview was compared with the same theme built by Tailwind and Vite, 207 computed values in each mode, the same but for one that no component reads, the image of the page asked from a part of the page in the other theme;
  - `tests/theme.test.ts`: the reading and the writing of a file, the contrasts, the quick settings, the links.
  - on Windows, format, lint, types and tests: 68 in `tests/`, 3,302 in `ui-styles`, 1,135 in `ui-react`.
- **Not checked:** Safari, Firefox, a real phone, a screen reader.
- **claude.ai:** nothing to send, the command says it is up to date.

### A theme in one file

- **Request:** before a "glass" style, prepare what lets an app change the whole theme with variables, in a single file. The list is closed, a theme is pasted in a file and loaded, and it follows Tailwind 4 strictly. Then a page that explains it. Writing themes, and a creator of themes on the site, come after.
- **Done:**
  - `@industrieh/ui-styles/theme.css`, the default theme, generated from `tokens.json`, to copy: a single `@theme`, with `light-dark()`;
  - `tailwind.css` gives the defaults and makes the bridge to the `--ih-…` that the components read;
  - fourteen new tokens, for what was written in the styles of the components: the backgrounds of what opens, of a `Box screen`, of the window bar and of a counter, the shadows, the round radius, the image of the page, the blur. No color is written in a component any more, and the test now refuses all of them;
  - the site: "A theme of your own" in Start, "Shadows and effects" and "The default theme" in Foundations. The READMEs and the guidelines;
  - why it is made this way is in [the decisions](decisions.md#2026-12-26-a-theme-is-one-file-of-tailwind-4).
- **Checked:**
  - the design has not moved: every page of the site before and after, dark and light, bone, violet and teal, 390 and 1280px, and seven components open. The pages of the components only differ by the noise of the rendering, the same as between two pictures of the old site. Home shows a new count of colors, Start and Foundations have their new parts;
  - three themes written for the occasion, translucent, with square corners and hard shadows, warm and very round, each built by Tailwind and Vite in a small app: dark and light, with a menu, a drawer, a dialog and a toast open, looked at in Chrome. A `Box screen` stays dark in the light theme. With the violet accent over the translucent one, with more contrast, and in forced colors: each goes over the theme as decided. They are not in the repository;
  - the pages of the 24 components whose style changed were read again next to it: none says something that is no longer true;
  - the new parts of the site, dark and light, bone and violet, 390 and 1280px;
  - on Windows, format, lint, types and tests: 36 in `tests/`, 2,972 in `ui-styles`, 1,135 in `ui-react`. The CI, on Linux, runs on the pull request.
- **Sent to claude.ai:** the five files that differ, out of 115: the tokens, the guidelines, the method, the styles and the index. Compared afterwards, they are the same as the ones built here. The 51 previews run without an error in both themes, and four were looked at. Its real page was not opened.
- **The explanation:** a private page on claude.ai, in French, with an editor where a theme is pasted and the page follows. In both themes, its components have the same colors, radii, shadows and fonts as the small apps built by Tailwind.
- **Met on the way:** the fixes for Windows had been made here too, then found in `main`, merged meanwhile. Those of `main` were kept.
- **Decided by the user:** no other theme than the default one is shipped for now. "Glass", if it comes, has its own pull request. Next is a full editor of themes on the site.
- **Not checked:** the contrast of the three themes, Safari, Firefox, a real phone, a real Tauri window, and an app without Vite.

### The design system builds on Windows, and the notes of `0.1.0-beta.3`

- **Request:** write the text of the GitHub release `v0.1.0-beta.3`; then, `bun run design-system` failing on Windows, look at why; then send the design system to claude.ai; then settle the CRLF and open a pull request.
- **The notes of the release:** written from the changelogs, in the form of the two betas before, with a "Before you update" section, since this one changes behaviors. Given to the user, not published: the release is theirs. npm still has `latest` on `0.1.0-beta.0`, so the `@beta` of the install line still holds.
- **Found:** `build.ts` and `preview.ts` wrote the absolute path of a file in an `import '...'` given to `Bun.build`. On Windows, `C:\Users\...\ui` holds `\u`, read as an escape: "Syntax Error". The first error the user saw, "The packages do not build", was only `bun install` not run yet.
- **Corrected:** `importOf()` in `apps/web/scripts/design-system/scripts.ts` quotes the path, with forward slashes, and both files use it. Not seen by the apps: no changeset.
- **Checked:** `bun run design-system` now goes to its normal next step, the index of claude.ai to read. `bun run lint`, `bun run typecheck` and `bun test ./tests` run on Windows: lint and types pass, one test fails, `the colors of the code never change the code`, on the CRLF of the checkout. `fmt:check` refuses 344 unchanged files, for the same reason. Not run on Linux or macOS, where the CI runs.
- **Also found:** `record.ts` wrote the paths of the fingerprint with the `\` of Windows, which gives another hash and another order than on Linux and macOS. They now have forward slashes.
- **The design system on claude.ai:** built from a temporary worktree checked out with LF and these changes applied, so that what is sent is what git holds: from the CRLF checkout, the SVGs of `brand/` looked changed and the fingerprint would have been wrong for everyone else. The 14 pictures were not uploaded again: their LF sha256 is the `source_sha256` of the uploads already there, and `.design-system/uploads.json` was written again from `list_assets`. Then sent, the 115 files, `mode: "replace"`, and `--synced`: inputs `5db71c9e6bd959de`, from `5dd5f06`.
- **What changed on claude.ai:** little. The components, their pages and the bundle of beta 3 were already there, sent from the branch of #16 (`b442a06`): `bundle.js` and every preview have the same sha256 as before. Only `README.md` and `method.md` (their links now point to `5dd5f06`), `tokens.json` (`meta.ref`, `meta.synced`) and the index (`lastChange`) changed. The recorded fingerprint had moved mostly with the version in `packages/ui-react/package.json`.
- **Looked at:** the sha256 of the files on claude.ai against those built; the previews of `Button`, `Segmented`, `Stats` and `Tier` in headless Chrome, dark and light, with the bundle and React loaded as claude.ai does: they draw, with the outline of `Segmented` and the dots of `Tier`. Not looked at in the page of claude.ai itself.
- **The CRLF:** a `.gitattributes` asks for LF on disk for every text file, whatever `core.autocrlf` says ([decision](decisions.md#2026-12-26-lf-everywhere-on-windows-too)). Git already held every file with LF: `git add --renormalize .` changed none. The checkout of the user was then written again with LF.
- **Then, one more on Windows:** `every file is in the list, once` in `packages/ui-styles/tests/components.test.ts` compared `./components\accordion.css` with `./components/accordion.css`. It now writes forward slashes. Hidden until then, as the tests of `tests/` failed first.
- **Checked, at the end, on Windows:** `bun run check` passes: format, lint, types, 36 tests in `tests/`, 2,269 in `ui-styles`, 1,135 in `ui-react`. `bun run design-system --status` says claude.ai is up to date. The CI, on Linux, runs on the pull request.
- **Not done:** the same `.gitattributes` in starmap, in "To do".

## 2026-12-25

### The whole code, gone through again

- **Request:** analyze the whole code again, correct what is found, and open a pull request.
- **How:** everything was read again, then used in Chromium in the ways that the examples do not show: every key on every control of the 65 examples, what opens from what opens, what leaves with the button that was pressed, forms sent with an error. Each bug was seen on the untouched code before it was corrected.
- **Found, and corrected:**
  - a `Button` in a `Tooltip` answered neither to Enter nor to Space, since the first version. None of those of the site does something, so it did not show;
  - the focus was lost each time it was on what left the page: a `SaveBar`, a `Notice`, an `EmptyState`, the buttons of a `Launch`, a tab of a `WindowBar` or of `Tabs`, a row of an `Accordion`, the button of a `Notice` or of a `Toast` that leaves alone. When a `Dialog` or a `Drawer` opened from a `Menu`, a `Select`, a `Combobox`, a calendar, or a card that moved meanwhile, was closed. And when a choice in a menu closed what held it, or removed its own row in a `Drawer`, when a `Dialog` asked before an item was removed, or when the reader was in another window meanwhile;
  - a `Dialog` next to an open list kept what React Aria puts on all that is around the list, `inert`. Opened from a menu, nothing in it had the focus; opened by the app, none of its buttons answered. It takes a `Dialog` in `<body>` itself, as an app made with Next.js can have, or a menu in another dialog. And what the components say to screen readers was not heard while a list was open;
  - a `Combobox` suggested nothing to a reader who typed in it after a `Dialog`, a `Drawer` or a `Toast` had closed. And when it left the page with the choice made in it, the next Tab started again from the top;
  - a form could never be sent again once a `Combobox` or a `DateField` showed the `error` of the app. A day typed out of `min` or `max` stopped the form without a word;
  - a click took `partial` off a `Checkbox` while the app still gave it. A `Checkbox` that is disabled looked like any other;
  - `Counter`, `Segmented`, `Stats`, `Board` and `Tree` wrote their numbers without the separators of the language. The other components stopped at three decimals: a small step showed the same number twice;
  - `onChange` was called with the value already there, by `Segmented`, `Tabs`, and the button that puts a `Stepper` back;
  - a cookie banner made of a `<dialog open>` kept Escape from closing a `Drawer`, and took what is said to screen readers;
  - the `dark:` classes of Tailwind never applied without `data-theme`;
  - the list of a field as wide as the window, or a very long choice, went out of the window. What is only read by screen readers made a page scroll by one pixel, and an `Avatar` named " " was empty;
  - on the home page, the "Undo" of the phone also took back what was changed after it.
- **Then looked for what was missed, and for what the corrections had broken:** a reader with a fresh eye, another agent, had the change before it was sent. It found thirteen defects, eight of them made by the change:
  - a card moved from its own "Move" menu lost the focus, the list of a `Combobox` and the text of a `Tooltip` opened by themselves when the focus came back, the last of two quick clicks was ignored, small numbers were rounded, a mark drawn in a chart did not get the focus back, a `Notice` took it from what had it since, a `DateField` stayed invalid for screen readers once the `error` was gone, and what `Suspense` or `Activity` hides kept it;
  - the others were there before: the button in a `Tooltip` and the very long choice above, and three promises of the change that did not hold everywhere;
  - the first tests had passed because jsdom gives the focus to what a browser refuses. `tests/setup.ts` now refuses it to what is `inert`, closed or hidden.
- **Then again:** a second one had what came out of it, and tried 2,164 ways to open and to close. It found nine more defects, seven of them made by the change:
  - a `Dialog` that the app opens when a field gets the focus could no longer be closed, the reader who typed in a `Drawer` lost the focus when the app changed `inline`, the page jumped to the row or the tab that took the focus, a card gave it to another board drawn by the server, nothing had it in a frame or in a shadow root, the text of a `Tooltip` no longer waited after a `Dialog`, and a count given as a text was gone;
  - a click on a button in a `Tooltip` now reaches the row around it, which was not said. And a button that the app disables while it saves lost the focus, as before;
  - correcting them showed one more, that both had missed: the page jumped to a `DateField` that got the focus back.
- **Then a third time:** a third one found eight, one of them made by the change:
  - a card that had changed place in its column lost the focus once it went to another one;
  - four promises did not hold everywhere: a button that is off while the app saves, as soon as something else was drawn meanwhile; two tabs that close one after the other while the reader is in another window; the board, which scrolled to a card that someone else moved; the next tab, worked out from an old list;
  - three were there before: a `Drawer` that opens while the reader is in another window, the focus in a frame inside a `Drawer`, and a button that a text replaces, in a `Notice` for example. This last one is left to the app, and its page says so.
- **Then at random:** hundreds of chains of steps in Chromium, where what opens holds what opens, found five more. The answer to a question that removed the button it came from gave the focus to the page behind the `Drawer`, when it was lost before: made by the change. The four others are above, and were there before: "Delete" in the menu of a row, the `Combobox` that leaves with its own choice, the `Dialog` next to an open list, and what was not heard. The fields, held by the app or by themselves, and the lists whose items change while they are used, were tried the same way: nothing more.
- **Tests:** `focus.test.tsx`, where the focus goes when what has it leaves; `forms.test.tsx`, whether a form leaves and what a field says; `tailwind.test.ts`, the theme compiled by Tailwind itself, which becomes a development dependency of `ui-styles`, at the version of the site; and new cases in the files that were there. 115 of them fail on the code of the day before. They were tried in their turn, by putting 523 small errors in what changed, one at a time, on a copy: they saw 471 of them. The others were looked at: four cases were added for those that count, the rest changes nothing, or a class that the pictures compare.
- **Checked:** `bun run check`. In Chromium, on the untouched code then on the new one:
  - the design has not moved: the 65 examples alone and the 42 pages of the site, 390 and 1000px, dark and light, bone and violet. The examples are the same to the pixel, but for the check box that is off, and for a page that no longer has one pixel too many. The pages differ by their corrected texts and example;
  - each key on each control of the 65 examples: the focus is never lost;
  - a `Dialog` and a `Drawer` opened from nine places, a button, a menu, a card, a list, and closed in two ways; a `Dialog` that asks before an item leaves, in 144 orders and ways to answer; the list of a field in 45 places of windows of 320, 390 and 820px; the check box that is off, in both themes, with more contrast and in a high contrast theme; `dark:` in the six cases of `data-theme` and of the computer;
  - 2,646 ways to open and to close what opens, in strict mode or not, with React in an element of the page, then in `<body>` itself; then some 1,900 chains of steps at random. Where the focus went to nobody, the app had taken an item off by itself, or nothing had it before;
  - the home page with the keyboard: its notice, its toast, the app of its phone;
  - axe on the 42 pages, in two settings that share nothing: nothing against WCAG 2.2 AA. The advice on landmarks stays, on the same three pages as before.
- **Checked elsewhere:** the tests of the components with React 19.2.0, the oldest one promised; a new install from the lockfile; the packages as npm would send them, in an empty project, with both ways TypeScript finds modules. An app that only imports `Button` gets the same 2.6 kB once compressed, the whole package weighs 139 kB in place of 136.7.
- **Seen, and left as it was:**
  - an item that the app takes off a `List`, a `Tree` or a `Board` takes the focus with it: only the app knows what comes next. So does one that leaves a `Drawer` without a question or a menu: there, the next Tab goes on from the right place;
  - a `DateField` calls `onChange` again when the same day is picked in its calendar: React Aria does it;
  - a `DateField` left with a part erased shows it missing, while the app still holds the last whole date: React Aria does it, a date field of the browser would give nothing. Its page now says so. To give `null` instead, or to show the date again, is a choice left to the user;
  - a `Combobox` shows its first choice once its form is reset, even when the app refuses this change: React Aria does it too;
  - on a phone, the focus that goes back to a text field opens its keyboard again;
  - in Chromium, a text field that gets the focus back once a `<dialog>` was closed with the mouse has no caret until something is typed in it. A page without any of our code does the same;
  - a `Drawer` hidden by `Suspense`, then shown again, does not take the focus back from where it went;
  - `dark:` also applies in a light part of a dark page. Tailwind cannot tell which of the two is closer;
  - a button turned off with `disabled` while the app saves loses the focus if a `Dialog` or a `Toast` then opens and closes: nobody knows any more that it had it. `busy` keeps it;
  - in a `Dialog`, what React Aria says by itself is not heard, like the number of results of a `Combobox`: it says it in the page behind. The page of `Combobox` says so;
  - a `Drawer` opened from a menu with `flushSync` does not take the focus: it stays on the button of the menu.
- **Sent to claude.ai:** the 28 files that differ: the components and their styles, the pages of the components concerned, and what names the commit they come from. The guidelines, the colors, the sizes and the logo are the same. Compared afterwards, the 115 files are the same as the ones built here. Its previews run without an error, and were looked at, in both themes. Its real page was not opened again.
- **Shown:** the built site, as a private page on claude.ai, for the user to decide on the merge.
- **Not checked:** Safari, Firefox, a real phone, a screen reader, a real Tauri window.

### Unused classes removed, Node 26 in the CI

- **Request:** remove the classes that are not used, add Node 26, open the pull request, and merge it once everything is right.
- **Done:**
  - the thirteen classes listed the day before are gone, and a fourteenth, `ih-columns`, that the list had missed: a variable of `Board` has the same name. `layout.css` held nothing else, so it is gone too. The changeset names them all, with what to do;
  - one of the two pairs of misleading names went with them: `ih-filters` no longer exists, `ih-filter` is the component `Filters`;
  - the CI tries the packed packages on Node 26, and the README lists the check.
- **Checked:** `bun run check`. The published CSS before and after: only these rules are gone. 600 pictures of the built site, 1280 and 390px, dark and light, bone and violet: the same to the pixel. The texts of the pages of the components concerned were read again: none spoke of these classes, none had to change.
- **Sent to claude.ai:** the four files that differ: the styles, and the three that name the commit they come from. Compared afterwards, the 115 files are the same as the ones built here. Its previews run without an error in both themes, and five were looked at. Its real page was not opened again.
- **Not done:** the ruleset of `main` does not require the job of Node 26 yet. It is a setting of the repository, left to the user.

## 2026-12-24

### The whole code, gone through

- **Request:** go through absolutely all the code, so that it is written as correctly as possible, easy to understand and well documented, and make sure that nothing is wrong or could go wrong later. The design itself was done the day before.
- **Found:**
  - code hard to read: `components.css`, 400 lines with several rules on many of them, short names (`v`, `n`, `i`, `p`), several variables declared at once, long components that computed and drew in the same breath, three files of the site that did everything;
  - some sixty bugs in the components, nearly all of the same kind: what an app does sooner or later, that no example does. A list that is empty or arrives late, a move that is refused, a number that is not round, a key pressed with Alt, a `ref`, an empty `error`, a `null` sent by a server, a client router. The list is in the changeset;
  - `scripts/publish.ts` took a registry that does not answer for a version that is not online yet.
- **Done:**
  - `ui-react`: every component and every helper read again, and rewritten where that made it clearer. What they compute is apart, and tested alone. A comment on every exported type, and the reason next to what looks odd;
  - `ui-styles`: one file per component, one declaration per line, and a list that gives their order. A rule no longer reaches what an app writes inside a component;
  - the site: one file per part of the home page and of the pages of the components, a catalog that is only data, and ids that TypeScript checks;
  - the scripts: the reader of props and the builder of the design system, cut into files that each do one thing; the three hooks share what they had in common, and the one of the log looks at the whole branch, not only at what is not committed yet; `bun run dev` builds the styles again when one of them changes;
  - stricter settings for TypeScript and for the linter, so that it stays that way;
  - the guides, the decisions, and a minor changeset for both packages. The page of each component was read again next to it, and the sentences that were no longer true, or never were, corrected.
- **Then looked for what was missed, and for what the clean-up itself had broken:**
  - three readers, other agents with a fresh eye. The first one found eight more bugs, five of them made by the clean-up: a `Board` that forgot a move when another one followed, or a `Toast` that stayed for good once its button with the focus was gone. The second one read everything as someone who arrives, 25 remarks: sentences that said the wrong thing, sizes written twice, a table of props that could skip a prop without a word. The third one looked for bugs alone, 15 of them: a `Select` that sent nothing once its form was reset, what opens from a `Dialog` behind it and out of reach. All settled, each bug with its test;
  - the components of before and after, played side by side on 4,965 cases: each prop of each example made missing, `null`, empty, negative or too large, then keys and clicks. The new code took `null` less well than the old one: corrected. The differences left are the ones listed in the changeset;
  - in a browser, what no example shows: a word too long for its place, a value at each end of a drawing, a link and a check box where only text was expected, any tag inside any component, a dialog with everything that opens in it, an app with a client router. `docs/component-docs.md` asks for it for each new component;
  - the styles, by taking out each of their 1,589 declarations in turn, in Chromium, on every example: under the mouse, with the focus, open, on a phone, in a high contrast theme. 81 changed nothing. Most of them serve another browser, the reset of Tailwind or a case that no example shows. 19 said again what was already said, and are gone: every computed style is the same without them;
  - the tests of the components, by putting 1,565 small errors in the code, one at a time, on a copy: a condition turned around, a line taken out. The first time, the tests saw 55% of them. The others showed that simple gestures had no test, that nine callbacks gave an event, that nothing failed when a component stopped writing one of its contents, and that some of the code did nothing. The last time, they saw 95%. The rest changes nothing, or moves a line of a drawing, which the pictures compare.
- **Tests:** the ones of `ui-react` run twice, as an app runs online, then in the strict mode of React, and any complaint of React in the console fails them.
  - `robustness.test.tsx`: 76 cases of what an app does sooner or later. 60 fail on the code of the day before;
  - `gestures.test.tsx`: what a click or the mouse does to each component, held by itself or by the app, what the app is given, and where a link goes;
  - `content.test.tsx`: each component writes all that an app gives it, once and in its order, a prop that only changes how it looks does so, and no class is without a style;
  - `styles.test.tsx`: any tag that an app writes in a component keeps its own look;
  - `lib.test.ts`: the numbers, the angles and the plan of a `Tree`, alone, and the sizes that the style writes too;
  - `examples.test.tsx`: axe on each example, then after each of its buttons, one test per button;
  - in `ui-styles`, the order of the styles, the sizes of the texts, the variables, and the contrast of every text on every ground it is on;
  - for the repository, the reader of props (`api.test.ts`), the colors written in the code (`colors.test.ts`), the links between the pages of the docs (`links.test.ts`, which found a dead one), the hooks and the versions of the packages.
- **Checked:** `bun run check`, here and in a new copy of the repository installed like the CI does. In Chromium:
  - the design has not moved: 600 pictures of the built site before and after, 1280 and 390px, dark and light, bone and violet. Every example alone is the same to the pixel, but for a few pixels of a line around the words above the rays of `Horizon` and `Timeline`, also on the home page, and for the count of a `Box`, rounded one pixel lower in one of them. The other pages differ by a text, or by an example that was corrected, and were looked at. The computed styles were compared too, on 72 pages, also with more contrast, less motion and a high contrast theme;
  - everything that opens, open, in the dark theme with a mouse and on a phone in the light one;
  - 320px wide, the same as a zoom of 400%, on 107 pages: nothing goes out, nothing is cut;
  - 13 uses with a real mouse and a real keyboard, on the site: dragging a card, turning a `Dial`, a `Toast` that waits. The bugs that need a browser, in the old code then in the new one: the focus of a `Board` with a slow server, Escape in what opens from a `Drawer`, a `Toast` whose button goes away;
  - the whole site gone through four times without reloading it, every button pressed: no error, and no listener or node stays behind;
  - axe on 300 pages: nothing against WCAG 2.2 AA;
  - the 65 examples drawn on a server, then taken over in the browser, in English and in French: React has nothing to say;
  - the packages as npm would send them, in an app made with Next.js 16: pages of the server, contents that arrive later, links, a form sent four times to its server. Then in an app with React Router, with plain addresses and behind a `#`. One page loaded for all the links, and what the bar holds stays. Three bugs came out of it, corrected with a test each: a link of a `Menu` led nowhere behind a `#`, nor did an address written in full, as a server sends them, and in a desktop app, whose address has no origin, a link to write a mail went to the router.
- **Checked elsewhere:** the two packages in an empty project: they load on Node 20, 22, 24 and 26, and their types hold with both ways TypeScript finds modules. The tests, the packages and their types also pass with React 19.2.0, the oldest one promised. `publint` has nothing to say, `bun audit` neither. An app that only imports `Button` gets 2.7 kB once compressed, 0.4 more than before, for the links. The styles weigh 9.4 kB, 0.4 more, and the whole package the same as before, 150 kB.
- **Seen, and left as it was:**
  - in Safari, a card of a `Board` dragged out of it leaves the last column lit until it is dropped: the event does not say where the card went. Elsewhere, it is corrected;
  - with a finger, the list of a `Combobox` can take 0.6 seconds to show: React Aria waits for the keyboard of the phone, so that the list does not jump. Seen in Chromium, which imitates a phone without a keyboard;
  - a `DateField` whose calendar is opened again within a tenth of a second after a day was chosen loses the focus. A script does it, not a hand;
  - thirteen classes that apps can use and that nothing in this repository uses or mentions: `ih-link`, `ih-stack`, `ih-columns--side-400`, `ih-fill`, `ih-filters`, `ih-bar`, `ih-toolbar`, `ih-toolbar__end`, `ih-choices`, `ih-settings`, `ih-drawer__title`, `ih-figure--end`, `ih-wide-only`. They are on npm since the first beta: to document, or to remove before leaving the beta;
  - two pairs of classes with names that mislead: `ih-setting` is the line of a `Switch` when the component `Setting` is `ih-set`, `ih-filter` is the component `Filters` when `ih-filters` is a search and its fields. A comment says so in each file. To rename before leaving the beta: an app without React writes them.
- **Sent to claude.ai:** the 87 files that differ, among them the guidelines, the styles, the components and their pages. The colors, the sizes and the logo are the same. Its previews run without an error in both themes, and ten were looked at. Opened in a check of its real page: Overview in light and dark, Components and Assets in dark, no error.
- **Shown:** the built site, as a private page on claude.ai, for the user to decide on the merge.
- **Not checked:** `scripts/publish.ts`, which was changed: only the answers of `npm view` it now tells apart were tried, never the script. Safari, Firefox, a real phone, a screen reader, a real Tauri window.

## 2026-12-23

### A design for everyone

- **Request:** go through the design of the whole project, improve it as much as possible, meet every accessibility criterion, and make the design as clean as it can be. As before: a pull request, a preview, and the user decides on the merge.
- **Found**, on 42 pages and 65 examples, in both themes, on a computer and on a phone:
  - told by a color or a pale background alone: what is on in `Segmented`, `Filters` and `Switch`, the days of `HealthBars`, the icon of a row, the parent of a node in `Tree`;
  - out of reach: moving a card without dragging or a keyboard, the search of `AppBar` on a phone, going past a bar, the end of a list that a bar covers, a `Toast` gone after 6 seconds;
  - lost: the focus when a button turns off, when a toast or a drawer closes; the words of a toast or of an error, which screen readers did not read;
  - nothing planned for more contrast or for the high contrast themes of Windows;
  - three plain bugs: in `WindowBar`, the close button covered half of a short name, and a click there closed the project; in the light theme without `data-theme`, counters and avatars could hardly be seen; the corners of a box cut the focus ring.
- **Done:** every component, its style, the tokens, the site and its examples. The list for the apps is in the changeset, `minor` for both packages, and the reasons are in the decisions. The guidelines have a section on accessibility. On the site, the list on the left keeps the current page in sight, and `/` no longer jumps to the search.
- **Tests:** axe on every example, as it comes and open, and what is written on a control has to be in its name. What is said, where the focus goes, what a finger, a key or a dictated word does, in `accessibility.test.tsx`. The contrast of every pair of colors, in each theme and with more contrast. No text that disappears in a high contrast theme. No component that asks which theme is on.
- **Checked:** `bun run check`. In Chromium, on the built site:
  - axe on the 42 pages, in dark and light, bone and violet, 1280 and 390px, then on 19 examples open: nothing against WCAG. The first passes used axe 4.11, where the rule on names is asleep; 4.14, the one of the tests, found the values of `Horizon`, corrected since. An advice stays, `landmark-unique`, on the three pages that show a bar inside the page, and an alert on an open `Combobox`: React Aria hides the rest of the page from screen readers until the focus leaves. Going through with Tab, what has the focus is never hidden;
  - the contrast of each text against the pixels behind it, 29,000 texts in these four settings: none too pale;
  - 29 behaviors one by one, with a mouse, a finger and a keyboard; every stop of Tab at 1280, 390 and 320px: the focus is seen, and whole;
  - 320px wide, the same as a zoom of 400%, then with the text spacing of WCAG: nothing cut;
  - the size of each target: 24px at least, and 44px for a finger, except the values of a `Horizon` (39px wide), the row of an `Accordion` (43px) and two buttons side by side (42px);
  - each page of the components read again and looked at, on a computer in the dark theme and on a phone in the light one; everything that opens, open; then in the high contrast themes and with more contrast.
- **Looked at again before asking for the merge**, on pictures of before and after: some focus rings touched or covered what was next to them. So the focus was measured, on the 170 stops of Tab of the examples in 8 settings, then on 6 pages of the site: how many pixels change by 3:1 when it arrives, against a 2px line all around (WCAG 2.4.13, level AAA).
  - Found: nothing at all on what is on in the high contrast themes, painted by the first version of this work; half of the ring on a field in error; a ring on the name only in `WindowBar`; a ring over the next choice in `Segmented`, `Filters` and `DateField`, over the edge of the card for the Move button of a `Board`; a ring under the bottom of the window.
  - Corrected, and rounded on a link in a text. The lowest is now 0.77 of a full line, for a row of a list: a ring drawn inside is a little shorter than the edge. So level AAA is close, not reached everywhere. A link that wraps on two lines is measured badly, and was looked at: its ring is whole. A test asks for a ring on whatever is painted in `Highlight`.
  - The other checks were run again: axe in two settings, the 29 behaviors, 320px wide, the rings that are cut; and the 11 pages concerned were read and looked at.
- **Sent to claude.ai:** the 52 files that differ, among them the tokens, the guidelines, the styles and the components. Its 50 previews run without an error and with nothing against WCAG, in both themes. Opened in a check of its real page: Overview in light and dark, Components in dark, no error. Sent again after the focus rings: 5 files, the 50 previews run again in both themes, the page opened again.
- **Shown:** the built site, as a private page on claude.ai, for the user to decide on the merge.
- **Not checked:** a screen reader, which is the main thing left: only names, roles and announcements were read, not heard. Safari, Firefox, a real phone, a real Windows theme (Chromium imitates it), a real Tauri window. The checks in the browser were made by hand and by scripts that are not kept: the CI does not run them.

### Colors in the blocks of code

- **Request:** syntax colors in the documentation, the code all white is not pretty. A pull request, a preview to look at, and the user decides on the merge.
- **Done:** four tokens, `code-keyword`, `code-string`, `code-name` and `code-property`, with their group in the foundations and their rule in the guidelines. The blocks of code of the site use them (`apps/web/src/site/highlight.ts`, with `sugar-high`): TypeScript, CSS, HTML and commands, from the name of the file. Minor changeset for `ui-styles`.
- **Tests:** contrast of 4.5:1 on `block` and `head` and distance to the states, in both themes; the colored words of every example, put back together, give the exact code.
- **Checked:** `bun run check`. In Chromium, on the built site: Get started and the code of an example, dark with bone, light with violet, dark at 390px; what Copy gives is what is shown; no console error, no horizontal scroll.
- **Sent to claude.ai:** the tokens, the guidelines, the styles and the index, the only files that differ. Opened in a check of its real page: Overview and Colors, no error.
- **Not checked:** the "Phone" switch, which does not change the blocks of code.
- **Also found:** `0.1.0-beta.2` is on npm, released by the user. The table above follows.

### The design system on claude.ai, built from here

- **Request:** update the design system on claude.ai, and do it each time a feature lands: everything must always stay up to date.
- **Found:** the design system "Industrieh" on claude.ai was the hand-written copy of 2026-12-16, in French, with six mockup screens and without Combobox, DateField, Tooltip, Tier, Identity, the accents or the identity colors.
- **Done:**
  - `bun run design-system` (`apps/web/scripts/design-system.ts`) builds every file of it: tokens with the accents, guidelines and method, fonts, the components as one script, React 19, the styles with the Tailwind classes of the examples, the types, one card per exported component (50) with the text of its page and the examples of the site that show it, the cover, the logo and the icons of `brand/`.
  - `docs/design-system.md`: when and how to send it. `docs/design-system.json` records what claude.ai shows; `.claude/hooks/design-system-reminder.ts` sends Claude back while it is behind. CLAUDE.md: a change is not finished until claude.ai shows it.
  - Sent to claude.ai in "replace" mode: the French files and the "Ecran" cards are gone. The 14 pictures of `brand/` are uploaded again under their English names.
- **Checked:** `bun run check`. The 50 previews in a frame like the one of claude.ai (tokens, styles, React, bundle loaded before them), dark and light: no error, nothing empty; Button, Progress, Identity, Tier, Select and WindowBar looked at.
- **Checked on claude.ai:** the design system opened in a check of its real page: the cover and the guidelines in light and dark, the Components view with the Button card running, no error.
- **Not checked:** every card one by one on claude.ai; a session without the artifact tools, which cannot send it.

### Tiers, neutral states, a bar per row, identity colors

- **Request:** a game that will use the design system sent four needs, written to serve any app: a tier shown without color, neutral states, a share on every row of a list, colors that say who something belongs to. Also two questions: can an app override the `--ih-` variables, and are the packages published. The user asked for all of it, and to see the site with the changes.
- **Done:**
  - `Tier`: a level told by a count of marks, with its page, its drawing and two examples.
  - `Identity` and five tokens, `identity-1` to `identity-5`, with their page, a map in a `screen`, and a group of their own in the foundations.
  - `Progress`: `size="small"` and `limit`. An example with one bar per row.
  - Three icons, `pause`, `hidden`, `exit`, and an example of neutral states on the page of Status.
  - The guidelines (identity, neutral states, counts, what an app may override), the README (an app with a need of its own), the decisions. A minor changeset for both packages.
  - Tests: Tier, Progress and Identity in `ui-react`; contrast and distance to the states of the identity colors in `ui-styles`.
- **Answered:** overriding means the accent only, and the packages are on npm in beta (see the entry below).
- **Checked:** `bun run check`. The identity colors with `validate_palette.js` of the dataviz skill, in both themes: neighbors and the first three all pass for people who see colors differently and at 3:1. In Chromium, on the built site: the pages of Tier, Identity, Stats and Progress, Status and Tag, the foundations and the overview, in dark with bone, light with violet, dark with violet at 390px, and in the phone view; no console error, no horizontal scroll.
- **Shown:** the built site, as a private page on claude.ai, for the user to look at before a pull request.
- **Not checked:** a screen reader; the keyboard, since nothing new reacts to it; the five identity colors all side by side on a real map; the private page itself, opened by Claude.

### `0.1.0-beta.1` is on npm

- **Done by the user:** the version pull request merged, then the GitHub release `v0.1.0-beta.1`, as a pre-release.
- **Checked:** the seven jobs of the Release workflow are green. It is the first release with the token in the `npm` environment, and the first one that updates the site: both work. In an empty project, `@beta` installs `0.1.0-beta.1` of both packages with npm and with bun, and `scripts/smoke.mjs` passes on Node 24. The site shows `0.1.0-beta.1`.
- **To know:** npm took about 5 minutes to serve the packages after the workflow was green ("being processed"). Until then, `@beta` still gives the previous version, and the two packages do not appear at the same moment. `latest` stays on `0.1.0-beta.0`.
- **Not checked:** the new version in a real app. A direct push to `main` being refused.

### The site follows the releases

- **Request:** update the site when a new version is published, and no longer at each merge on `main`.
- **Done:** `pages.yml` no longer starts on a push. `release.yml` calls it once the packages are on npm, and it can still be run by hand. The README and the decisions follow. No changeset: nothing changes in the packages.
- **Found:** the `github-pages` environment only accepted the branch `main`, and a release runs on its tag. The user allowed the tags `v*` there too.
- **Checked:** build, format, lint, types and tests of `bun run check`, and that the workflow files are valid YAML. The two rules of `github-pages`, read through the GitHub API.
- **Not checked:** the call itself, which only runs on a real release.

### `main` is protected

- **Request:** protect the public branch on GitHub, then bring the docs up to date with the settings.
- **Done by the user, on GitHub:** the `main` ruleset, `NPM_TOKEN` moved from the repository to the `npm` environment, that environment limited to the tags `v*`, workflow permissions set to read, Secret scanning and Push protection turned on.
- **Done here:** the README (rule for contributors, steps of a release, settings to make once), the comments of `ci.yml`, `version.yml` and `release.yml`, the error message of `release.yml` when the token is missing, a rule in CLAUDE.md. No changeset: nothing changes in the packages.
- **Found on the way:** the checks were first entered with the `CI /` that pull requests show in front of their names. They matched nothing, and a pull request with a green CI stayed blocked.
- **Checked:** `bun run check`. The settings, read through the GitHub API. Pull request #5 went from blocked to mergeable once the names were right, and its four checks count as required.
- **Not checked:** a release with the token in its new place, and a direct push to `main` being refused.

### The log and the install commands say what is online

- **Request:** correct the log and the install commands, before the next beta.
- **Found:** `0.1.0-beta.0` of both packages is on npm since 2026-12-17, published by the user from a GitHub release. The log, the README and CLAUDE.md still said that nothing was. The repository is public, and the site is online.
- **Also found:** npm gives `0.1.0-beta.0` to whoever installs without a tag. `latest` was set by the first publication, and the next betas only move `beta`. The commands now ask for `@beta`, in the three READMEs and on the site, where it follows the version of the package. `tests/install.test.ts` fails when the READMEs and the pre-release mode disagree.
- **Done too:** the READMEs of both packages link the site. Patch changeset for both, since npm shows these READMEs.
- **Checked:** build, format, lint, types and tests of `bun run check`, and the site under `/ui/`. `npm install` with `@beta`, in an empty folder, installs both packages. The Get started page shows the new command on the dev server. The online site: five pages and an example in a phone, with no error in the console and no failed request.

### Pages that follow their component

- **Request:** keep the phone view for now, React Native components will replace it later. Write notes so that Claude knows how to update a page: a component that changes has its page reviewed, and corrected if needed, without being asked, and the same for a new component. Make it solid. Fix the problems found. Commit and push.
- **Done:**
  - [component-docs.md](component-docs.md): where each part of a page comes from, what to read again for each kind of change, the steps for a new component, what no check sees.
  - `bun run docs:review`: lists the components whose code or style changed since their page was last read again, and signs the ones that were. The fingerprints are in `apps/web/docs-reviews.json`, the script in `apps/web/scripts/reviews.ts`.
  - `tests/site.test.ts`, so `bun run check` and the CI, fails while a page waits for its review. It also refuses a page without a drawing, and a text that names a prop, a value or a component that does not exist. That last one found a mistake at once: Timeline talked about the `screen` of Box without a link to it.
  - `.claude/hooks/docs-reminder.ts` sends Claude Code back once, when it finishes, with the list of the pages.
  - The two bugs of `ui-styles` found with the phone (see below) go out with this push.
- **Checked:** `bun run check`. The whole loop, on temporary changes: a line in `button.tsx`, a rule of `.ih-toast`, a new component and a removed one are all reported, the hook sends back once and not twice, and an unknown name is refused.
- **To know:** the first fingerprints were taken on the pages as written today from the code. They were not read a second time for it.

### The components in a phone

- **Request:** the site only shows the web side; show the mobile side too, the way the native docs of HeroUI put the components in a phone. Commit and push of the reference pages below, done first, on top of the review of the pull request.
- **Seen at HeroUI:** a Web / Native switch above the menu, and on each native page a phone in the preview frame. What it shows is a video.
- **Done:**
  - A Computer / Phone switch above the menu of the components, kept for the next visit. On "Phone", every example runs in a phone, live: the screen is a page of its own, 390px wide (`?phone=button.busy`), so the rules for phones apply and drawers, dialogs and toasts stay in it. It follows the theme, the accent and the language, and opens alone in a tab.
  - WindowBar and Launch stay as on a computer, with a sentence saying so. On a real phone there is no phone drawn around the examples.
  - The overview shows a small app in a phone: open a ticket, mark it as done, undo it.
  - **Two bugs of `ui-styles` found on the way.** The rule that makes controls 44px high on a phone set `--control-height`, without the `--ih-` prefix: buttons, options and settings menus stayed at 36px. And a floating `Toast` broke its text at half the width of the screen. Fixed, with a patch changeset and a test.
- **Checked:** `bun run check` and `BASE_PATH=/ui/ bun run build:gallery`. In a browser, on the dev server: the 55 screens in a phone, with nothing wider or taller than it, buttons at 44px and no console error; the calendar, a menu, a select, a combobox, a dialog, a drawer and a toast opened in it; the small app; the theme changed around a phone; a link followed from inside it, then Back; the 36 pages at 1440px in "Phone"; dark with bone, light with violet; 800px wide, the whole site at 390px; the calendar in French.
- **Not checked:** a real phone, with a finger.
- **Not done:** real native components. These are the ones of `ui-react`, at the size of a phone. `ui-native` still waits for WargameApp.

### A full reference for each component

- **Request:** the pages of the components lacked a complete description, with the list of the attributes; make something more complete.
- **Done:** each page now has a description, links to its sections (`#/components/button/props` can be shared), the import line, when to use it and what to use instead, more examples, the props, the keyboard, accessibility and tips, and related components.
  - **Props:** name, type, default and description, read in the types of `ui-react` by `apps/web/scripts/api.ts`, a small Vite plugin. Objects such as `BoardCard` or `items[]` get their own table, and so do inherited props. More than 200 props had no description: they are written as comments in the components, so editors show them too. Patch changeset for `ui-react`, which also exports `CounterProps` and `ListProps`.
  - **Texts:** in `apps/web/src/docs.ts`, one entry per page.
  - **Examples:** 23 more, named `<page>.<example>.tsx`.
  - **New pages:** AppBar, Page, SideNav and Setting, UiProvider. They were exported without a page of their own. 36 pages in all.
  - **Tests:** `tests/site.test.ts` fails when a prop has no description, a component has no page, a link leads nowhere or an example is not shown.
- **Checked:** `bun run check` and `bun run build:gallery`. In a browser, on the dev server: the 36 pages at 1440px and 390px, with no error in the console and nothing wider than the screen; Button, Board and Segmented (390px) looked at in dark with bone, WindowBar, SideNav and Drawer in light with violet. The keys were tried on Select, Menu, DateField, Combobox, Dialog, Drawer, Board, Switch, Dial and Tooltip. The new examples that react were clicked through, except the ones of Dial, Segmented, Select and Toast.
- **Not checked:** a screen reader; every page looked at one by one; the Pages workflow, as before.

## 2026-12-18

### Review of the site pull request

- **Request:** check the whole pull request of the site (#3) and fix what is wrong, on its branch.
- **Done:**
  - A link to the page already shown, like the bar of the demo app in "Make it yours" (`#/`), no longer sends the overview back to its top: `site/route.ts` scrolls up only when the route changes.
  - On the overview of the components, every SVG drawing grew 9px past its 16:10 frame, so the cards of Logo and Icon, drawn in HTML, were shorter than Another logo next to them. The drawing now sits inside a frame of fixed ratio.
  - Avatars and counters in the drawings were almost invisible in the light theme: they now take `line` there, as `.ih-avatar` and `.ih-counter` do.
  - The theme of the last visit is set in `index.html` before the first paint: the light theme no longer shows dark for a moment on each load.
  - The "Beta" tag of the overview is neutral: green says it is done.
  - The Copy button no longer leaves an unhandled error when the browser refuses the clipboard.
  - Rose is about 30 degrees from `danger`, and teal about 35 from `ok`, not the same distance: corrected in the entry below and in the decision of the day.
  - To do: the design system on claude.ai lacks five accents, not only violet.
- **Checked:** `bun run check`. `BASE_PATH=/ui/ bun run build:gallery`, then in Chromium on `vite preview` under `/ui/`: the 36 routes, after a reload, in dark and light, at 1440 and 390px, with no console error, no failed request and no horizontal scroll; every card frame of the overview the same height; the demo bar link keeps the scroll, a real page change goes to the top; with the script of the app blocked, the page is already light; the light theme of the overview with teal, looked at. The action SHAs of `pages.yml` match their tags. The links to the sources point to files that exist.
- **Not checked:** the Pages workflow itself, still waiting for a public repository. The clipboard refused by a real browser.

### An overview of the components

- **Request:** a home page for the components, each one shown as a small drawing, like the "all components" page of MUI.
- **Done:** `#/components` now opens an overview: a search field (`/` jumps to it, an empty state when nothing matches), then one section per family, each component as a card with its drawing, its name and when to use it, linked to its page. The 32 drawings are in `site/pictos.tsx`: hand-drawn SVG with the colors of the tokens as Tailwind classes, so they follow the theme and the accent, with 1px lines whatever their size. The screens that stay dark in an app (horizon, timeline, launch, tree) stay dark in their drawing. On a phone, two cards a row with the name only. The side nav and the phone menu of a component page start with "All components". CLAUDE.md: a new component also gets its drawing.
- **Checked:** types, lint, format, `bun run check`. In a browser: the overview in dark with rose and in light at 1440px, every card has a drawing (32), `/` focuses the search without typing in it, "date" leaves DateField, "zzz" shows the empty state, "All components" goes back to the overview, 390px with no horizontal scroll.
- **Not checked:** each drawing in the light theme one by one, beyond the first family.

### Orchid and rose

- **Request:** two more accents, in the style of teal.
- **Done:** `orchid` (292 degrees) and `rose` (334 degrees) in `accents.json`, built the way teal is: a soft color with the dark of bone on it in the dark theme, a deep one with white on it in the light theme. The only free hues were there: yellow and green belong to the states, blue and violet are taken. The changeset of blue and teal became `new-accents.md`, for the four. In the bar of the site, the accent is now a Select: six choices are too many for a Segmented. Docs list the five accents.
- **Checked:** `bun run check`, with the contrast tests on every accent (256 in `ui-styles`): about 7:1 on the button in the dark theme and 8.5:1 in the light one. In a browser, dark theme: the overview in orchid, then in rose next to a Delete button.
- **Not checked:** the two accents in the light theme in a browser.
- **To watch:** rose is about 30 degrees from the red of `danger`, a little closer than teal is to green (about 35). Side by side in the dark theme, pink and coral stay apart, but it is the closest pair.

### Blue and teal accents, the new overview, neutral names

- **Request:** keep the alternative overview; remove the names of real projects (calc40k and the like) from the site, to keep it neutral; two more accents like violet, a blue one and a green one.
- **Done:** the alternative overview replaced the first one at `#/`, and `#/alt` is gone. In the site and the examples, calc40k, starmap, orbit and wargameapp became neutral names: `atlas`, `shop`, `blog`, `docs`, `example`. Two accents in `accents.json`, `blue` and `teal`, which the build turns into `accents/blue.css`, `accents/teal.css` and their four HeroUI themes; minor changeset for `ui-styles`. The guidelines forbid a green accent, so the user chose teal over a true green (see the decision). The site now lists every accent of `accents.json` by itself: in the bar, in the phone menu and in the cards of "Make it yours", each with the file to import. Guidelines, READMEs and get started name the three accents.
- **Checked:** `bun run check`, with the contrast tests now run on the two new accents too (172 in `ui-styles`). In a browser, the overview with blue then teal: the main button, the switch, the dial and the horizon follow. The text of the Segmented controls of the bar, reported as off center: measured on the pixels in Chromium, the letters sit in the middle of the 36px height, within half a pixel.
- **Not checked:** the new accents in the light theme in a browser, beyond their contrast tests; the HeroUI themes in a HeroUI app.
- **Left as is:** the docs, `CLAUDE.md`, the decisions and the usage of `violet` in `accents.json` still name the Industrieh apps (WargameApp, starmap): they describe the project, they are not shown by the site.

### An alternative overview

- **Request:** another home page, with more components on show, more inviting, with the theme changes on the page itself, more complete and with more style.
- **Done:** a second overview at `#/alt`, next to the first so both can be compared; the Overview tab stays lit on both. From top to bottom: a hero with a large title and a live desktop app (window bar with tabs, compact bar, sprint timeline, one panel on the right); the design system in numbers (`Stats`, counted from the exports, the icons and the tokens); "Make it yours", where theme cards (each a small page drawn in its own theme), accent cards (colors read from `tokens.json` and `accents.json`) and the language change the whole site and a live app screen beside them; "Every piece, live", a grid of working components, each linked to its page, with a notice whose Rebase can be undone from a toast; the shapes and states of the design language; the launch screen, whose moon follows the pointer along the orbit; and a closing install block. Theme, accent and language moved into a context (`site/settings.tsx`) so a page can change them.
- **Checked:** types, lint, format, `bun run check`. In a browser, on the dev server: the page in dark with bone and in light with violet at 1440px, picking the theme and the accent from the page, and 390px with no horizontal scroll. No console errors.
- **Not checked:** every live component of the grid one by one; the Toast undo was not clicked through in the browser.
- **Open:** the page shows more than one primary button and more than one `Box screen`, which the guidelines limit for an app screen. Accepted here as a catalog, to be confirmed by the user.

### Dialog centered on Tailwind 4

- **Request:** on the site, the dialog opened in the top left corner.
- **Done:** a modal `<dialog>` is centered by the `margin: auto` of the browser, and the reset of Tailwind 4 sets every margin to 0. `.ih-dialog:modal` gets its `margin: auto` back, in `components.css`, so every app on Tailwind is fixed too; patch changeset for `ui-styles`. On the site, the preview frame no longer stretches a lone button to its full width.
- **Checked:** in a browser, the Dialog page of the site: the dialog opens in the middle, the button keeps its width. `bun run check`.
- **Not checked:** an app outside this repository.

### A site for the design system

- **Request:** a page for the repository, built from GitHub, that presents the UI the way sites of UI libraries do. Shown locally, nothing committed.
- **Done:** the gallery in `apps/web` became the site, with four pages: an overview (the launch screen as a hero, the install command for bun, npm or pnpm, a screen built with the components, the principles and what comes with the packages), get started (install, styles, theme, language, accent, desktop, logo, without React, HeroUI), foundations (every color, text style, radius, space, size and icon, read from `tokens.json`), and one page per component with a Preview and a Code tab, a link to its source, and the previous and next ones. The examples moved from `examples.tsx` to one file each in `apps/web/src/examples/`, listed in `catalog.ts`: the Code tab shows the file that runs. Theme, accent and language are kept between visits; on a phone they are in a menu. `.github/workflows/pages.yml` builds the site under `/ui/` and deploys it to GitHub Pages on every push to `main`, and is skipped while the repository is private. The favicon comes from `brand/`. README and CLAUDE.md follow.
- **Checked:** types, lint and format of the gallery; `BASE_PATH=/ui/ bun run build:gallery`, whose assets point to `/ui/assets/`. In a browser on the dev server: the overview in dark with bone at 1440px, a component and its code in light with violet, the foundations in light with violet, the overview, a component and get started at 390px, with no horizontal scroll of the page; the phone menu switches the theme. No errors in the console.
- **Not checked:** the Pages workflow itself, which can only run on GitHub once the repository is public and Pages is set to "GitHub Actions". The copy button was not tried with a real clipboard. Every component page was not opened one by one.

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
