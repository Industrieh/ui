# How the library is written

Every component has the same habits: whoever knows one knows how to use, read and change the others. **Read this page before writing or changing the code of a component, and follow it.** It is written for Claude first.

- It says how the code is written. What the design asks is in [guidelines.md](guidelines.md), the steps of a new component and of its page on the site in [component-docs.md](component-docs.md#a-new-component).
- A star\* marks what TypeScript, the linter or a test refuses. The rest holds all the same, and nothing else will say it.
- When this page and the code disagree, one of the two is wrong. Correct it, and say so in the log. Never add a second way to do the same thing.
- A new habit is written here in the commit that brings it, and the components that are already there take it too.

## Start from what is there

The closest component is the model: the same names, the same order, the same kinds of tests.

| A component that                    | Starts from                              |
| ----------------------------------- | ---------------------------------------- |
| names a state, a kind or a key      | `Status`, `Tag`, `Kbd`                   |
| shows things of the same kind       | `ListRow`, `Accordion`                   |
| puts things in order                | `SortableList`, or `Board` by step       |
| opens and closes in its place       | `Box`, with `useFold`                    |
| chooses between a few things        | `Segmented`, `Filters`, `RadioGroup`     |
| is a field                          | `Field`, or `Select` when a list opens   |
| sets a number                       | `Slider`, `Stepper`                      |
| opens from a button                 | `Menu` or `Explain`, with `Popover`      |
| blocks the page                     | `Dialog`, with `useModal`                |
| comes above the page, or next to it | `Toast`, `Drawer`, with `useReturnFocus` |
| leads to other pages                | `SubNav`, `TabBar`, `SideNav`            |
| stays in sight at an edge           | `ScreenBar`, `TabBar`, with `useRoom`    |
| draws numbers                       | `Progress`, `Horizon`                    |
| is a chart                          | `BarChart`, [on its own terms](#a-chart) |
| holds a text that the app writes    | `Callout`, `Step`                        |

### What several components need

It is in `packages/ui-react/src/lib/`, written and tested once. **What a second component does goes there**, and gets its line here\*.

| For                                              | Use                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| A value that the app holds, or not               | `useValue`, `useNumber` between two bounds                          |
| What opens and closes in its place               | `useFold`: closed, it stays in the page, hidden                     |
| A control that is off, for a reason              | `useOff`, which hears its `Setting` too, and `useIsOff` for a field |
| An element around a content that can be left out | `hasContent`: `n > 0 && n` gives `false`, a data `null`             |
| The classes of an element                        | `cx`                                                                |
| The color and the icon of an item, and their say | `lookOf`, `toneIcon`, `useToneLabel`                                |
| A title, and the level of the titles under it    | `useHeading`, `LevelContext`, `InPageContext` for the first one     |
| A word, a number, a date                         | `useLabels`, `useFormat`                                            |
| A place in a range, a step                       | `shareOf`, `clamp`, `snap`, `tidy` for 0.1 + 0.2                    |
| A drawing: a circle, a line, a short number      | `onCircle`, `angleOf`, `line`, `short`                              |
| A key that closes, a key that is not ours        | `closeOnEscape`, `isShortcut`                                       |
| What appears and has to be said                  | `useAnnounce`, `useAnnounceContent`, `announce` once it is done     |
| A `<dialog>` that blocks the page                | `useModal`                                                          |
| A key of the whole page                          | `topDialog`: what is behind a dialog does not answer                |
| What opens from something that is above the page | `AboveContext`, and `keepTheme`: dark, from a `Box screen`          |
| What can leave with the focus inside, even alone | `useReturnFocus`                                                    |
| An item that leaves while its list stays         | `useKeptFocus`                                                      |
| A field of React Aria that gets the focus back   | `hearBack`: the field hears it, the app does not                    |
| A field whose list opens while it has the focus  | `keepPlace`: once it is gone, Tab goes on from there                |
| What takes the focus as it opens                 | `giveFocus`: the page stays where it is                             |
| A focus that the reader did not move             | `isGiven`: nothing opens, nothing scrolls                           |
| Whether the focus is on an element, or inside it | `holdsFocus`, in a frame and a shadow root too                      |
| A row that scrolls                               | `useCurrentInView`, `revealFocused`                                 |
| What scrolls on its side when it is too wide     | `useScrolls`: the keyboard reaches it then, and only then           |
| A bar that stays in sight                        | `useRoom`: what gets the focus stops next to it, a `Toast` above it |
| A list that has just opened                      | `revealCurrent`: its current page is in sight                       |
| A text to copy, and to say that it is            | `useCopy`                                                           |
| A page to go to                                  | `Link`. Under it, `NavigateContext`, `routeOf` and `opensElsewhere` |
| A link to a part of the page                     | `useSectionLink`: the focus goes to the title too                   |
| The part of the page being read                  | `useCurrentSection`                                                 |
| Dark or light, as the page has it                | `useTheme`                                                          |
| The words of a code, each with its kind          | `highlight`, `languageOf` for the name of a file                    |
| What answers a typed text                        | `search`, the best first, then `inGroups`; `isIn` for a single text |

`Link` goes through the router of the app: it is in place of every bare `<a>`\*. Next to it, in `components/`, some parts are not exported: `LinkOrButton`; `BackButton`, the way back of a bar; `Popover`, for whatever opens from a button; `Fold`, for a navigation that is a list in a column and a box to open elsewhere; `FoldingHead` and `FoldingMark`, for a part that opens and closes; `NavRow` and `NavItems`, for the pages of a navigation; `Reason`, for why a control is off; `Anchor`, for a title that is the link to its place; `useFieldNote`, for what a field says below itself.

## A file

- One component, `packages/ui-react/src/components/<name>.tsx`. Two that never go without each other share it: `List` and `ListRow`.
- In this order: the types of its items, `export interface <Name>Props`, its constants, the component, then the parts it is made of. A reader stops as soon as they know enough.
- `import * as React from 'react'`\*, then `React.useState`: a name says where it comes from.
- An exported component is a `function` that takes its props apart in its parameters\*, with a comment, one sentence that says what it is for\*, and a return type\*: `React.JSX.Element`, `| null` when it can draw nothing. The site reads all of it.
- A number, a list or a time that means something is a constant in capitals, with a comment that says what it is or where it comes from.
- What two components share has its own file, that no entry exports. Its comment starts with "Internal:"\*.
- A comment says why, or what a browser does by itself. Never what the line below already says.

## The props

The same thing has the same name everywhere. See how the others say it before looking for a word.

| Prop                                | Is                                                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| `label`                             | The name, a `string`. Written on a field. When it is not, its comment says "for screen readers"    |
| `title`                             | What is written on top. A `ReactNode`, unless something else has to read it as a text              |
| `options`, `items`, `groups`        | A list to choose from, a list to show, a list in parts. Or the word of the thing: `cards`, `days`  |
| `id`                                | What a callback gives. What serves as a key says so: "Unique in the list."                         |
| `value`, `defaultValue`, `onChange` | A choice, held by the app or by the component                                                      |
| `selected`, `onSelect`              | What was pressed, most often to show its details. Without `href`, a button                         |
| `onBack`, `backHref`, `backLabel`   | The way back to the screen before                                                                  |
| `open`, `onClose`                   | What the app opens. `onOpenChange` for what also opens by itself, at first with `defaultOpen`      |
| `tone`, `icon`                      | The state, and the kind. An `icon` replaces the one of the `tone`                                  |
| `detail`, `aside`, `footer`         | A second line in gray, what is on the right, what is below                                         |
| `action`                            | The one thing to do about it                                                                       |
| `hint`, `error`                     | Below a field. The error replaces the hint, and is read as soon as it appears                      |
| `busy`, `disabled`                  | Something runs. It cannot be used: where the component has a place for it, it is the reason itself |
| `size`, `variant`                   | A few words. Never a number of pixels, except for an `Icon` and a `Logo`                           |
| `href`                              | Makes it a link                                                                                    |
| `className`                         | For an app that has a width to set: its comment says on what                                       |

- **Every prop has a comment\***: what the reader or the app gets, in one sentence. A default that the code does not show is told, "By default…". The site and the editors show it.
- **A boolean says what it adds, and is `false` by default**: `flush`, `hideLabel`. Only a part that nearly every app wants is there without asking: `copy` of `CodeBlock`, `buttons` of `Dial`.
- **A word that a component writes by itself can be replaced**, by `label` or by a prop of its own.
- **A component that is one tag takes what this tag takes**: `extends React.ComponentProps<'li'>`. What comes before `{...rest}`, an app can replace. What comes after, it cannot. `cx(…, className)` keeps both classes.
- **A callback gives the value, never the event**\*: `onChange(value)`, `onSelect(id)`, or nothing at all, `onClose()`. It is called, `onClick={() => onClose()}`, never handed over: an app can give a function that takes something else. Three follow their tag: `Button`, `Field` and `Checkbox`.

## State

- `useValue` for whatever the app can hold. `undefined`: the component holds it. `null`: the app does, and nothing is chosen.
- What can be worked out from the props is worked out while drawing. A copy of them in a state is late, or forgets to follow.
- What a listener or a timer calls is a `React.useEffectEvent`: it sees the last props, and is set once.
- An effect undoes all that it did: the tests play it twice, in strict mode.
- Nothing reads `window` or `document` while drawing, since a server draws it too. `useSyncExternalStore`, with a value for the server, when it has to.
- What a browser may not have is asked for: `scrollIntoView?.(…)`, `matchMedia?.(…)`. The tests of an app run without them.
- A list with nothing in it draws nothing: `return null`, once the hooks are called.

## What it writes

- No word is written in a component: `useLabels()`, in English and in French. The no-break space of the French signs is in the label\*.
- No number, unit or date either: `useFormat()`.
- What an app may leave out goes through `hasContent`, before the element around it.
- The words that are seen on a control are in its name\*, and come first: who dictates says them. What tells two of them apart comes after, "Copy deploy.ts".
- A number is never cut. Where it can be narrow, it is written smaller: the component gives its length in `--ih-letters`.

## Tags, keyboard and focus

- The right tag does most of the work: `<button type="button">`\*, `<nav>` with a name, `<dialog>`, `<output>`. A list has `role="list"`\*: without bullets, Safari no longer says that it is one.
- **Behavior comes from React Aria** as soon as there is a list, a calendar or something that opens.
- An `id` is made from `React.useId()` and the place in the list. Never from the one of an app: with a space in it, it would point to two elements.
- **The focus is never lost.** What closes gives it back, what is taken away hands it to what is next, and a button that turns off keeps it, with `aria-disabled`.
- What appears far from the reader is said, without moving the focus.
- What can be dragged can also be moved with the arrow keys. A key pressed with Ctrl, Alt or Cmd is left to the browser.

## Style

- `ih-<component>`, `ih-<component>__<part>`, `ih-<component>--<look>`. A class without a rule is a mistake\*.
- One file per component, with a comment on top that says what it draws, in the list of `components.css`\*. Of two rules of the same weight, the last of the list wins: what dresses another component comes after it.
- **A style stops at what its component writes**\*. A rule on a bare tag goes through a child, `.ih-setting > p`. One that has to reach what the app writes is in a `:where()`, and leaves out whatever has a class of ours, `:not([class*="ih-"])`.
- A text that the app writes in a component is a `Prose`: `ih-prose` next to its own class, as in `Step` and `Callout`. A second set of rules for the same tags would soon look different.
- Colors, corners, shadows and fonts are tokens\*. A small corner is `min(4px, var(--ih-radius-inner))`: it is square in a theme that is.
- What depends on a prop is a variable that the component gives to its element, like `--ih-filled`, listed in the tests\*. The classes are also written by hand, without React: what can do without the variable has a value there, `var(--ih-letters, 1)`.
- Every `:hover` is in `@media (hover: hover)`\*: under a finger, it stays on what was touched. `:focus-visible` is a rule of its own.
- The focus ring is the one of `base.css`. `outline-offset: -2px` puts it inside, for what touches an edge, scrolls, or has a neighbor.
- **What a finger, a phone, less motion and more contrast change is in the last four files\***, `touch.css`, `phone.css`, `motion.css` and `contrast.css`, never in the file of the component.
- **What opens, closes or changes place does not move here.** `packages/ui-motion` does it from outside, in the apps that want it: it knows a component by its classes and its `aria-` attributes\*, and changes nothing of it. A new component that opens, closes, moves something or shows what is on gets its part there, in the same change, and one that a class is renamed in keeps its motion only once it is renamed there too. **It is looked at with this package and without**: the site has it on, and a browser can slow it down ten times.
- **What touches an edge of the window stays away from the notch and from the home bar**\*: `max(12px, env(safe-area-inset-left))`, on each side that it touches, in `phone.css` too. Its background goes up to the edge.
- **A bar that is `sticky` says how much room it takes**\*, in `--ih-room-top` or `--ih-room-bottom`: a value for one row in its file, for an app without React, and `useRoom` measures the rest. The `scroll-margin` of what gets the focus reads them, and so does what comes above the page at that edge. Two bars can be at the same edge: the one that goes the furthest counts, and a `SaveBar` stands on a `TabBar`.
- What depends on the room that is left, and not on the window, is in a `@container`. 280px parts a column from the width of a phone.
- In a high contrast theme, what is on differs from the rest by more than its color: a thicker line, a background.

### In a narrow place

That is where reviews find the most. A component is tried 320px wide, on a phone and in a column of a wide window, with real words: French ones are long.

- What can shrink says so: `min-width: 0` in a row, `minmax(0, 1fr)` in a grid. Without it, one long word pushes the page.
- **What is on the right of a name takes half of the row at most**, `fit-content(50%)`, **or goes below**\*. As wide as it wishes, a date leaves one letter per line to the title.
- A long word is cut, `overflow-wrap: anywhere`. Next to a button, the text also keeps a width of its own: it would shrink down to a letter.
- A width given by an app, `w-64`, weighs more than ours. Where a phone needs something else, `max-width` stops it.
- **What can take the focus ends where its box does**, like a day of a `Horizon`, or the box is `overflow: clip`, like `Stats`. In an `overflow: hidden`, the browser moves all that the box holds to show it whole, and nobody can move it back.

## A chart

It is in `packages/ui-charts`, and written like any other component. What is its own:

- **What it computes is in `src/core/`**: functions that know neither React, nor a page, nor a color. The charts of an app made with React Native will start from them. They are tested there, with numbers.
- **What it takes from `ui-react` comes from `@industrieh/ui-react/kit`**: the words, the numbers and the dates. Its style is with the others, in `packages/ui-styles`.
- It is an SVG, or boxes when it needs no axis, hidden from screen readers. What it says is in real text next to it, and in the range `<input>` that the keyboard moves along: the browser gives the keys.
- **The color of a mark is its `color`**, given by an `ih-paint--…`: the drawing reads `currentColor`, and no text ever has it.
- Its size is measured. On a server, and until it is on the page, it keeps its room and writes its numbers.

| For                                              | Use                                                       |
| ------------------------------------------------ | --------------------------------------------------------- |
| Numbers on their way to other ones               | `useMoving`, and `useGrowing` for bars. `DRAW` for a line |
| A chart drawn as the reader gets to it           | `useSeen`                                                 |
| The room it has                                  | `useSize`                                                 |
| What a finger, a mouse or the keyboard reads     | `useReading`, then `Plot`, which draws the bubble         |
| The color of a series, how many places there are | `paintOf`, `markOf`, `placesOf`                           |

## What it owes the app

- What the app gives it is on the page. All that it writes has its line in `WRITTEN`, in `content.test.tsx`, and a prop that only changes how it looks has one in `DRAWN`.
- Each callback has its line in `gestures.test.tsx`: what it gives, and that it gives nothing more.
- A component that takes any content goes in `PLACES`, in `styles.test.tsx`: its style stops at what it writes itself.

### What an app gives it

Try the component with what an app gives it sooner or later: a list that is empty or arrives late, a value that is not in the list, `null`, a number out of its range, a handler that changes nothing. `packages/ui-react/tests/robustness.test.tsx` has an example of each.

No test sees the rest, look at it in a browser: a word longer than its place, a value at each end of a drawing, a link and a button where only text was expected, the same component twice on the page.

## Tests

| What                                                     | Where                                       |
| -------------------------------------------------------- | ------------------------------------------- |
| What it writes, and what a prop adds                     | `content.test.tsx`                          |
| What it does                                             | `components.test.tsx`, or a file of its own |
| Names, titles, keys, what is said                        | `accessibility.test.tsx`                    |
| The focus, when something opens, closes or leaves        | `focus.test.tsx`                            |
| What the app is given, the mouse, a link                 | `gestures.test.tsx`                         |
| Late, missing or wrong data                              | `robustness.test.tsx`                       |
| A field in a form                                        | `forms.test.tsx`                            |
| Where a style stops                                      | `styles.test.tsx`                           |
| A function of `lib/`                                     | `lib.test.ts`                               |
| A chart, and what it computes                            | `packages/ui-charts/tests/`                 |
| A rule that holds for every style, the colors of a theme | `packages/ui-styles/tests/`                 |
| The site, the docs, the scripts, the habits of this page | `tests/`                                    |

- `show(<Component />)`, from `tests/show.tsx`, draws it as an app does. `show(<Component />, 'fr-FR')` for the words in French.
- A test looks for what the reader finds, a role and its name. Its title says what is right, in words: "Select: gives the chosen value, not an event".
- An error or a warning in the console fails the test\*.
- **A correction comes with a test that was seen to fail without it.**
- **A defect found in one component is looked for in all the others**, and the test goes through all of them: it then holds for the next one too.
- jsdom has no layout. A place, a size or a scroll is seen in a browser, and the log says what was looked at.

## The site

- An example is a file, `<page>.<what>.tsx`, short enough to copy, with an `export default`. It imports the packages and nothing else\*: what is shown is what runs. Its names are neutral: `atlas`, `shop`, `blog`, `docs`.
- What a page says is in `catalog.ts` and `docs.ts`, never in the page.
- What the site draws comes from the packages. What it had to make for itself may be a component that is missing: say so.
- Its logic is in functions without React, tested in `tests/`: `src/theme/` for the theme editor, `src/site/route.ts` for the addresses.

## A script

- A comment on top: what it does, and how to run it.
- What a test needs is exported. A file that is both imported and run only runs by itself: `if (import.meta.main)`.
- An error says what to do next, in a sentence.
- A path that goes in a file, in a link or next to another one is written with `/`: `.replaceAll('\\', '/')`. Windows gives `\`, and the CI, on Linux, does not see it.
- What cannot be taken back has a command of its own, that nothing else calls: `release:publish`.
