# Design guidelines

Industrieh brings together the apps of one person: calc40k, starmap, showtime, WargameApp and the next ones. The interface is as clean as a good work tool and as soft as the inside of a spaceship. Three principles decide everything:

1. **Calm when all is well.** This is the dark cockpit rule from aviation: color only shows up to say something.
2. **Thin lines, not effects.** Boxes are separated by a 1px line. No gradient, blur or glow. Only what sits above the page has a shadow: menu, drawer, toast, save bar. This is the default theme: [another one](#a-theme-of-its-own) can choose otherwise.
3. **One important thing per screen.** A number, a message or an action stands out, the rest stays in its place.

When something is not covered here, pick the plainest option.

## What makes an app recognizable

- The visor skull and its red eye, next to the name of the app (`Logo`).
- The same top bar everywhere (`AppBar`).
- The horizon (`Horizon`, `Timeline`, or `Launch` when the app opens) and the dial (`Dial`), each at most once per screen.
- The bone color, `action` in the dark theme.

## Color

| Color         | Means                                     | Tokens                                   |
| ------------- | ----------------------------------------- | ---------------------------------------- |
| Bone or black | What you can do, what is chosen           | `action`, `accent`                       |
| Green         | It is done, it is online, it is improving | `ok`, `ok-ground`, `ok-line`             |
| Amber         | It works, but it needs a look             | `warn`, `warn-ground`, `warn-line`       |
| Red           | It is broken, or about to be deleted      | `danger`, `danger-ground`, `danger-line` |

- Background `ground`, boxes `block`, box headers `head`, lines `line`. Text `ink`, secondary text `muted`.
- A button is never green: green says it is done, not that it is to be done.
- A color always comes with a word or an icon.
- `logo-eye` stays in the logo. It is not for errors or notifications.
- A share that is neither good nor bad, a part of a whole, takes the accent of the app: `Progress` with `tone: 'accent'`.
- A state with nothing to report, like waiting, paused or on the way, stays gray: `muted`, or `info` for what is moving, each with its own icon. Never amber: `warn` asks for a look.
- Never hard-code a color in an app. To change a shade, edit `packages/ui-styles/tokens.json`.
- An app does not write an `--ih-` variable: it imports an accent, or loads [a theme](#a-theme-of-its-own). A need of its own gets its own variables, with its own prefix (`--orbit-…`), built on the `--ih-` ones, and is told here first: often it belongs in this repository.
- In code, every color is an `--ih-…` variable: `var(--ih-block)`. With Tailwind: `bg-block`.

Two themes, dark by default. A `Box` with `screen` stays dark in both, like a dashboard screen in a bright cabin: only one per page. What opens from it, a list or a menu, is dark too.

### Identity: who it belongs to

Five more colors, `identity-1` to `identity-5`, say who a mark belongs to: a side, a team, an organization. They never tell a state.

- They stay at least 30 degrees from green, amber, red and the eye of the logo, and can be seen on the page, in a box and on a `screen`. A test checks it.
- Give them in order, 1 first. The first three can be told apart side by side, even by people who see colors differently. From the fourth, the name carries more of the weight.
- Always with the name: `Identity` in a list or a legend, a title on a mark of a map.
- On marks and swatches only: never on a button, a tab or a text. The accent of the app is for what you can do.
- Mine against the others needs no identity color: the color of the text against `muted`.

### Code

A block of code is the one place where color tells the kind of a word: `code-keyword`, `code-string`, `code-name` for components and tags, `code-property` for props and attributes. Signs and comments are `muted`, the rest is `ink`.

- Only inside a block of code, on `block` or `head`. Code in the middle of a sentence stays plain.
- None is green, amber or red: a word of code is never a state. A test checks it.
- A command to type has only its first word in color.
- A language that `CodeBlock` does not know stays plain: no color is better than a wrong one.

### One accent per app

An app can replace bone with its own color, for `action` and `accent` only: violet, blue, teal, orchid or rose. WargameApp has violet. States stay green, amber and red, so an accent is never one of these three colors. Teal is the closest it gets to green, and rose to red: each one far enough from the state next to it not to be mistaken for it.

### A theme of its own

An app can load a theme: one file, in plain Tailwind 4, that gives other values to the colors, the radii, the shadows, the light of a title, the background of the page, the blur of what opens above it and the fonts. [How to write one](../README.md#an-app-with-its-own-theme).

- **The list of variables is closed.** A theme never styles a component on its own. When one is missing, it is added here, for every theme.
- **What a color means does not change.** Green is done, amber needs a look, red is broken: a theme picks the shade. The logo and its eye are not a state: a theme can color them.
- **What makes a screen usable is not in a theme**: the spaces, the height of the controls, the size of the texts, the focus ring, the shapes, the motion.
- **It keeps the contrast** of the [accessibility rules](#accessibility), in both themes. A transparent color is measured on the darkest and the lightest point of what is behind it. A picture of any color behind a transparent box cannot be read for sure. A drawing of a few pixels, a lit window or a branch, is not a background: a text crosses it, and never sits on it.
- **Another theme is a choice of the app**, never the default one. The ones we ship, in `packages/ui-styles/themes`, pass the same tests.
- The other rules of this page say how to build a screen: they hold in every theme.

## Shapes tell the kind

When an app holds several kinds of objects, each kind has a **shape**, never a color: `shape-target`, `shape-triangle`, `shape-star`, `shape-dot`, `shape-diamond`. Color stays free to tell the state. Two things can then be read at a glance, without a legend.

- The same kind keeps the same shape everywhere: tree, board, buttons, details.
- A person is always shown as neutral initials (`Avatar`).

## Counts tell the level

A level among a few, in order, like the grades C, B, A, S, is a **count of marks** (`Tier`), never a color or a shape: color is taken by the state, shape by the kind. From two to six levels; beyond that, write the number.

A share on every row of a list, like the health of an item, is a number with a small bar (`Progress` with `size="small"`). The bar stays gray while all is well and only takes `warn` or `danger` below a threshold. A ceiling it cannot go past is a mark on the bar (`limit`). `Horizon` and `Dial` stay one per screen.

## Charts

A chart answers one question, and its title asks it. When the answer is a single number, write the number: `Figure`, `Stats`.

- **One strong color.** The bar that is read has the `accent`, the others are gray. Two things that matter as much as each other get two identity colors, in order. What is only there to compare with is gray, `muted`.
- **Never a rainbow**: past three series, make two charts. Green, amber and red still mean a state, in a chart too.
- **The number is written**, on top, where a finger does not hide it. The bubble says the same thing next to the point: nothing is only in the bubble.
- **The axis starts at zero.** When it does not, the box says so.
- **One axis.** Two things that are not counted in the same unit are two charts, one below the other.
- `BarChart` for places or kinds, lying down when their names are long. `LineChart` for time. `PartsChart` for a whole, `ring` when the total matters most. `Sparkline` next to a number. `Horizon` stays the drawing of the main number of a screen: once, in a `Box` with `screen`.
- **A chart moves by itself**: it is drawn as the reader gets to it, in 1.1 s at most, then its values go to their new place. It is the one exception to motion that only answers an action, because the way a line goes is what it says. A `LiveChart` has a button that stops it.
- No gradient and no light in the default theme. A theme can add one, `drop-shadow-chart`, or let the page show through the bars, `opacity-chart`.

## Text

- **Barlow** everywhere, in three weights: 400 for reading, 500 for buttons and labels, 600 for titles.
- Six sizes are enough: `figure` 56, `article-title` 40, `page-title` 24, `block-title` 16, `body` 15, `detail` 14. `tag` (13) is for tags and counters only. The two largest have the weight 500.
- `article-title` is the title of a page to read. A screen of an app never has it: its title is a `page-title`.
- Sentence case everywhere. No spaced-out capitals and no small label above a title.
- Numbers aligned in a column use `font-variant-numeric: tabular-nums`.
- A word longer than its line, an address or a hash, is cut in two rather than going out of its box. A number never is. What has to stay on one line, like the name of a tab or of a column, is short.

## Shape and space

- Radii: `radius-block` for boxes, `radius-notice` for messages and menus, `radius-control` for buttons and fields, `radius-inner` inside a control. The smaller the item, the smaller the radius.
- `space-4` (16px) between two boxes and inside a box.
- `space-2` (8px) between two buttons side by side: the focus ring of one does not touch the other.
- Controls are 36px high on a computer and 44px on a phone: `control-height` takes care of it.
- Content is aligned left, up to `page-width`. Never a box inside a box.

## States

- **On**: what is chosen or turned on has an outline, `control` or `action`, on top of its background. Two grounds side by side are too close for many eyes: a background alone never tells a choice.
- **Hover**: the background changes slightly, nothing moves or grows. It is a comfort: a finger and a keyboard never see it.
- **Focus**: a solid 2px `ink` ring, visible on every background, and whole. It goes inside an item that touches the edge of a box, as round as the box, or that is in a list that scrolls: outside, it would be cut. Inside too when another choice is right next to it, as in `Segmented` or in a calendar: outside, it would cover its outline.
- **In progress**: `busy` on the button, or on a `Progress` when the work is not behind a button, with a text that says what is happening. It turns while something really runs, never as a decoration or in a demo.
- **Disabled**: the reason is written next to it. `Segmented`, `Switch`, `RadioGroup` and `Setting` ask for it: `disabled` is the reason itself. What does not apply now stays in sight, with the choice that was made: a setting that comes and goes is looked for. A button that turns off when it is pressed keeps the focus, with `aria-disabled`.
- **Motion** is short, and only answers an action, but for the [charts](#charts). A color changes in `fast`, a small mark in `move`. It stops with `prefers-reduced-motion`.
- **What opens, closes or changes place** is there at once. It moves in an app that adds `@industrieh/ui-motion`: 100 to 280 ms, longer for what is larger or comes from further, and always as fast or faster on the way out. It arrives without a bounce, and it never holds the reader back: what closes gives the page back before it is out of sight.

## Accessibility

Every component follows WCAG 2.2, level AA, and a new one has to. The tests run axe on every example, and measure every color of text on every background and every mark on what is around it. What they cannot see is here.

- **Contrast**: 4.5:1 for a text, 3:1 for what you must see to use a control or to read a bar: the outline of a field (`control`), the mark of what is on, each part of a `Progress`. `line` and `button-line` only separate things: nothing is told by them alone.
- **Color never comes alone.** A word, an icon, a height or a count says the same thing. When the icon is all there is, its `label` says it: "To check".
- **Keyboard**: Tab reaches everything, in the order of the page. The focus is never lost: what closes gives it back, and what covers it closes with Escape. A key pressed with Ctrl, Alt or Cmd is left to the browser: Alt and an arrow go back to the page before.
- **Pointer**: 24px to aim at, 44px for a finger. What is dragged can also be moved without dragging, with the arrow keys, and from a menu or with buttons.
- **Said out loud**: what appears far from where the reader is, like an error, a toast or a save bar, is announced, without moving the focus. A name starts with the words on the screen.
- **Time**: a message with a button stays 20 seconds at least. It waits while the pointer or the focus is on it, and for whoever is in another window. Better: it stays until it is closed.
- **Zoom**: a page read at 400% is a page of 320px. What a computer shows is on a phone too, laid out in another way, or one tap away. A wide table, a board or a tree scrolls inside its box. What the keyboard reaches there is shown whole, and a row of tabs shows its current one.
- **What the reader asks of the computer wins**, over the theme and over the accent: less motion, more contrast, a high contrast theme. The tokens answer for every component. With more contrast no text is gray, and a pale background becomes an outline: dashed for what is off or outside a filter.
- **Only the tokens know the theme.** A rule that starts with `[data-theme=light]` misses the apps that follow the computer.
- **Left to the app**: `lang` on `<html>`, a title per page, a single `Page` per screen, a `label` on what has no text, a setting to turn off the keys pressed alone.

To check a screen: go through it with Tab only, then at 320px wide, then in shades of gray, then in a high contrast theme.

## Undo rather than confirm

A window that blocks the page has a high price. Most of the time, one of these does without it.

- Sorting, moving, renaming: do it right away, then a `Toast` offers "Undo".
- Deleting for good: a `Dialog`, whose button repeats the verb.
- One to three fields that have nothing to do with the page behind, a name to give: a `Dialog` with `onSubmit`, whose button says what it does. The first field has the focus, and Enter sends.
- The values of an item, or more than three fields: a `Drawer`, where the page stays in sight.
- A link to share: a `Button` that copies it, then a `Toast`. No window.
- Settings that go together: a `SaveBar` on the first change. A single setting applies right away.

## Voice

Short, simple sentences, spoken to one person. The pirate world lives in the logo, not in the words.

- Button: "Send again". During: "Sending". After: "Both emails are sent."
- Error: "Add an extension, like .com". Say how to fix it, without apologizing.
- Empty screen: "No cards yet", then the first action.

No emoji and no exclamation marks. Each app chooses its own language. In French, say "tu".

## Building a screen

1. `AppBar`, then `Page` with a title and at most one main action.
2. A `Notice` when something needs attention, only one.
3. The main information first, then the details. What you look at on the left, what you set on the right.
4. A series of items: `List`. A row that opens something, or that is picked, is pressed whole: `onSelect`, with `selected` for the current one. Rows whose order the reader sets: `SortableList`. Values to compare: `Table`, whose rows start with a `<th>`: on a phone, the names stay while the numbers scroll. One choice to make among a few that have to be compared: `RadioGroup`.
5. Plan the empty, loading and failed screens, and the phone.

What most readers leave as it is, or already know, goes in a `Box` or a `Section` that opens and closes, `collapsible`. Closed, its `summary` says what it holds, so that nobody has to open it to know: "3 machines, 24 cores". It takes a tone only when something is wrong inside. What everyone comes for is never closed.

Why a number is what it is goes in an `Explain`, on the number itself. A `Tooltip` is only for what a button does: a finger never sees it.

The numbers of one item, two to eight of them, go on one line in its box or below its name: `Stats` with `variant="plain"`. The ones of the whole page have a box of their own.

The pages of the settings, more than three of them: a `SideNav` on the left. On a phone it is a box that shows the current page, and opens on the others.

The reader chooses between dark and light with `ThemeSwitch`: in the bar of a site, in the settings of an app. Until they do, an app without `data-theme` follows the computer.

An app with many screens or many actions has a `CommandPalette` in its bar: a few letters go anywhere. It is a shorter way, never the only one. In a site of docs, the list starts with the pages, and their parts come once something is typed.

Numbers to compare in a table line up on the right: `ih-number`, on the title of the column and on its cells.

### On a phone

- **Three to five pages that people go back and forth between** go in a `TabBar`, at the bottom, under the thumb. The `AppBar` has the same ones for a computer, and only keeps the name and the actions on a phone. Two bars that stay in sight are enough: `sticky` on the `AppBar` is for an app whose actions are needed all along. The pages under one of them are a `SubNav`, below the title.
- A screen for one task, with its `ScreenBar`, has no `TabBar`: the way out is the arrow or the cross.
- A choice whose words have no room next to a title shows its icons, `iconOnPhone`: only for icons that everyone in the app has already seen with their word.
- **A task that takes the whole screen** has no `AppBar`: a `ScreenBar` at the top, with the way out and the name of the screen, then the `Page`, then an `ActionBar` at the bottom, with where the reader is and the one thing to do next. The three are in a column as tall as the window, `min-height: 100dvh`.
- The way back is an arrow on the left. A cross, on the right, leaves the whole task. A screen rarely has both.
- **Three to five steps** go in a `StepNav`, under the title of the `ScreenBar`. A step that is done can be opened again. Two steps need no list: the title says where the reader is.
- What stays in sight takes room from what is read: a bar has one line, two at most, and a screen never has a `SaveBar` and an `ActionBar`.
- A `Drawer` takes the whole width up to 600px. What it shows has a way back, its cross.
- The page asks for the whole screen, with `viewport-fit=cover` in its viewport. The components then stay away from the notch and from the home bar. What an app draws by itself against an edge adds `env(safe-area-inset-…)`.

## Building a page to read

A guide, a page of docs. Its own components come from `@industrieh/ui-react/docs`.

- The pages of a guide are in a `SideNav`, on the left of the text and above it on a phone.
- The text goes in a `Prose`: one title of 40px, a sentence or two that say what the page is about, then parts. Its lines stop at 72 characters.
- A title that someone may want to share is a `Heading`, the link to its own place. Its `id` stays the same when its words change.
- With more than three parts, a `TableOfContents` goes in the `aside` of the `Prose`, on the right. When there is no room, it is a box to open above the text.
- What a component, a function or an object is made of: `PropsTable`. On a phone, its rows are stacked, where a table would go out of the screen.
- A word of code in a sentence is a `Code`: a file, a prop, a command. Never a button or the name of a product.
- What to do in order: `Steps`, each one with a title that starts with a verb. One short sentence per step is a bare numbered list.
- Something to see and its code: `Preview`, the two in one frame. A code of more than ten lines goes in a tab of its own.
- At the end of the page: a `Pager`, the page before on the left, the page after on the right.
- At the end of every page of a site: a `Footer`, its license on the left, three or four links on the right. An app where people work has none.
- A code, a command or a tree of files: `CodeBlock`, under the name of its file. The reader copies it with the button.
- A note or a trap next to the text: `Callout`, two or three per page. A tip is not green, which says that something is done.
- `Notice` is not for that: it says what is happening now, and screen readers say it as soon as it appears.
- A link has words that say where it leads, even out of their sentence. In a text, it is underlined, in the color of the words around it.

## Building a desktop app

Everything sits in an `ih-window`, as tall as the window.

1. `WindowBar`: the skull and one tab per open project. `lights` on macOS.
2. `AppBar` with `compact`: the pages of the project, search, undo and redo. The settings of the project are the last tab; those of the app are in `WindowBar`.
3. `Page` with `wide`: the main object takes the space, with **a single panel** on the right. What you select replaces the content of that panel, or opens in a `Drawer` when the page needs the full width.
4. With no open project, `Launch` and the list of recent projects.
5. Plan for 800px wide: columns stack on top of each other.

Each piece runs on its page of the site: [WindowBar](https://industrieh.github.io/ui/#/components/window-bar), [Launch](https://industrieh.github.io/ui/#/components/launch), [Tree](https://industrieh.github.io/ui/#/components/tree).

### Keyboard

- Every frequent action has a key, shown with `Kbd` near the button or in its hover text.
- `/` searches in the page, `?` shows the shortcuts, Escape closes, `z` undoes.
- Ctrl K, or Cmd K on a Mac, searches in the whole app: `CommandPalette` answers to it by itself. No app gives this key to something else.
- A key pressed alone, like `/` or `z`, can be turned off in the settings of the app: someone who dictates types it without meaning to. An app without settings keeps to the keys with Ctrl or Cmd.
- Everything that can be dragged can also be moved with the arrow keys.
