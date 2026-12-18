# Design guidelines

Industrieh brings together the apps of one person: calc40k, starmap, showtime, WargameApp and the next ones. The interface is as clean as a good work tool and as soft as the inside of a spaceship. Three principles decide everything:

1. **Calm when all is well.** This is the dark cockpit rule from aviation: color only shows up to say something.
2. **Thin lines, not effects.** Boxes are separated by a 1px line. No gradient, blur or glow. Only what sits above the page has a shadow: menu, drawer, toast, save bar.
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
- Never hard-code a color in an app. To change a shade, edit `packages/ui-styles/tokens.json`.
- In code, every color is an `--ih-…` variable: `var(--ih-block)`. With Tailwind: `bg-block`.

Two themes, dark by default. A `Box` with `screen` stays dark in both, like a dashboard screen in a bright cabin: only one per page.

### One accent per app

An app can replace bone with its own color, for `action` and `accent` only: violet, blue, teal, orchid or rose. WargameApp has violet. States stay green, amber and red, so an accent is never one of these three colors. Teal is the closest it gets to green, and rose to red: each one far enough from the state next to it not to be mistaken for it.

## Shapes tell the kind

When an app holds several kinds of objects, each kind has a **shape**, never a color: `shape-target`, `shape-triangle`, `shape-star`, `shape-dot`, `shape-diamond`. Color stays free to tell the state. Two things can then be read at a glance, without a legend.

- The same kind keeps the same shape everywhere: tree, board, buttons, details.
- A person is always shown as neutral initials (`Avatar`).

## Text

- **Barlow** everywhere, in three weights: 400 for reading, 500 for buttons and labels, 600 for titles.
- Five sizes are enough: `figure` 56, `page-title` 24, `block-title` 16, `body` 15, `detail` 14. `tag` (13) is for tags and counters only.
- Sentence case everywhere. No spaced-out capitals and no small label above a title.
- Numbers aligned in a column use `font-variant-numeric: tabular-nums`.

## Shape and space

- Radii: `radius-block` for boxes, `radius-notice` for messages and menus, `radius-control` for buttons and fields, `radius-inner` inside a control. The smaller the item, the smaller the radius.
- `space-4` (16px) between two boxes and inside a box.
- Controls are 36px high on a computer and 44px on a phone: `control-height` takes care of it.
- Content is aligned left, up to `page-width`. Never a box inside a box.

## States

- **Hover**: the background changes slightly, nothing moves or grows.
- **Focus**: a solid 2px `ink` ring, visible on every background.
- **In progress**: `busy` on the button, with a text that says what is happening.
- **Disabled**: the reason is written next to it.
- Motion is short, `fast` and `move`, and only answers an action. It stops with `prefers-reduced-motion`.

## Undo rather than confirm

- Sorting, moving, renaming: do it right away, then a `Toast` offers "Undo".
- Deleting for good: a `Dialog`, whose button repeats the verb.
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
4. A series of items: `List`. Values to compare: `<table className="ih-table">`.
5. Plan the empty, loading and failed screens, and the phone.

## Building a desktop app

Everything sits in an `ih-window`, as tall as the window.

1. `WindowBar`: the skull and one tab per open project. `lights` on macOS.
2. `AppBar` with `compact`: the pages of the project, search, undo and redo. The settings of the project are the last tab; those of the app are in `WindowBar`.
3. `Page` with `wide`: the main object takes the space, with **a single panel** on the right. What you select replaces the content of that panel, or opens in a `Drawer` when the page needs the full width.
4. With no open project, `Launch` and the list of recent projects.
5. Plan for 800px wide: columns stack on top of each other.

The Orbit mockups, linked from [the log](LOGS.md#mockups), show the expected result.

### Keyboard

- Every frequent action has a key, shown with `Kbd` near the button or in its hover text.
- `/` searches, `?` shows the shortcuts, Escape closes, `z` undoes.
- Everything that can be dragged can also be moved with the arrow keys.
