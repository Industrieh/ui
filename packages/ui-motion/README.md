# @industrieh/ui-motion

Smooth motion for the components of [`@industrieh/ui-react`](https://www.npmjs.com/package/@industrieh/ui-react), for the apps that want it. Without this package, everything works the same: what opens is there at once.

See it, and turn it off to compare: https://industrieh.github.io/ui/#/start/motion

## Install

```sh
bun add @industrieh/ui-motion@beta
# or
npm install @industrieh/ui-motion@beta
```

Keep `@beta` while the versions are betas: without it, npm gives the first one and stays there.

## Use it

Import its styles, and put `UiMotion` once in the app. There is nothing to change in your screens.

```css
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-motion/styles.css';
```

```tsx
import { UiMotion } from '@industrieh/ui-motion'
import { UiProvider } from '@industrieh/ui-react'

export function App() {
  return (
    <UiProvider locale="en-GB">
      <UiMotion />…
    </UiProvider>
  )
}
```

To let the reader turn it off, stop rendering it: `{hasMotion && <UiMotion />}`.

## What moves

| Component                                                                                                   | How                                        | In     | Out    |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------ | ------ |
| `Menu`, `Select`, `Combobox`, `DateField`, `Tooltip`, `Explain`                                             | Grows out of what opens it                 | 140 ms | 100 ms |
| `Dialog`, `CommandPalette`                                                                                  | Comes up a little, and the page darkens    | 200 ms | 140 ms |
| `Toast`, `SaveBar`                                                                                          | Comes up from the bottom                   | 240 ms | 160 ms |
| `Drawer`                                                                                                    | Comes from its side                        | 280 ms | 200 ms |
| `Accordion`, `Box`, `Section` and `ListRow` that open, and `SideNav` or `TableOfContents` in a narrow place | Unfolds, and pushes what is below          | 220 ms | 220 ms |
| The reason of a `Segmented`, a `Switch` or a `Setting` that is off                                          | Unfolds next to it                         | 220 ms | 220 ms |
| `Segmented`, `Tabs`, `SubNav`, `AppBar`, `TabBar`, `SideNav`                                                | The mark of what is on goes to the new one | 220 ms |        |
| `List`, `Board`, `SortableList`                                                                             | Rows and cards go to their new place       | 260 ms | 150 ms |

- **What the reader does never waits.** What closes is gone at once, for the keyboard and for screen readers: what is seen leaving is a copy that nothing can reach.
- **Changed on the way, a move turns** instead of starting again: a list can be sorted twice in a row.
- **Nothing bounces**, and nothing moves by itself: motion only answers an action.
- **Nothing moves for a reader who asked the computer for less motion.**

## Good to know

- A row of a `List` is known by its `key`: with its rank as a key, a row does not move, its text changes.
- A row of a `SortableList` that is dragged follows the hand with or without this package. With it, the others slide to make room, and the row settles once it is let go.
- A list of more than 200 rows is drawn again without moving, and so is one that is about something else.
- A `Toast`, a `Drawer` or a `SaveBar` shown `inline` is a part of its page: it does not move.
- It takes about 7 kB, compressed. The browser plays everything. The curve of what changes place is a spring of [Motion](https://motion.dev), and only that part of Motion is loaded.

## License

[MIT](LICENSE).
