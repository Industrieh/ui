# @industrieh/ui-motion

## 0.1.0-beta.2

### Minor Changes

- 183f0e1: The new components move too, with nothing to change in an app.

  - A `Box`, a `Section` and a `ListRow` that open unfold, and their summary makes room for what they hold.
  - The rows of a `SortableList` go to their new place. While one is dragged, the others make room for it, and it settles once it is let go.
  - The mark of a `TabBar` and of a `SubNav` goes to the page that is open.
  - The reason of a control that is turned off unfolds next to it.
  - `Explain` grows out of the word that opens it, and a `Dialog` with a form comes like any other.

### Patch Changes

- Updated dependencies [183f0e1]
- Updated dependencies [73ccbba]
  - @industrieh/ui-styles@0.1.0-beta.6

## 0.1.0-beta.1

### Minor Changes

- 273f05a: The first version: smooth motion for the components of `@industrieh/ui-react`, for the apps that want it.

  Import `@industrieh/ui-motion/styles.css` after the styles of the components, and put `<UiMotion />` once in the app. There is nothing to change in the screens, and an app without it works as before.

  - **What opens and closes**: `Dialog`, `CommandPalette`, `Drawer`, `Toast`, `SaveBar`, `Menu`, `Select`, `Combobox`, `DateField`, `Tooltip`, `Accordion`, and the `SideNav` or the `TableOfContents` that folds on a phone. What closes is gone at once for the keyboard and for screen readers: only a copy is seen leaving.
  - **What is chosen**: the mark goes from one choice to the other in `Segmented`, `Tabs`, `AppBar` and `SideNav`.
  - **What changes place**: the rows of a `List` and the cards of a `Board` go to their new place. Changed on the way, they turn without a jolt.

  Nothing moves for a reader who asked the computer for less motion. It takes about 7 kB, compressed.
