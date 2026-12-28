# @industrieh/ui-motion

## 0.1.0-beta.1

### Minor Changes

- 273f05a: The first version: smooth motion for the components of `@industrieh/ui-react`, for the apps that want it.

  Import `@industrieh/ui-motion/styles.css` after the styles of the components, and put `<UiMotion />` once in the app. There is nothing to change in the screens, and an app without it works as before.

  - **What opens and closes**: `Dialog`, `CommandPalette`, `Drawer`, `Toast`, `SaveBar`, `Menu`, `Select`, `Combobox`, `DateField`, `Tooltip`, `Accordion`, and the `SideNav` or the `TableOfContents` that folds on a phone. What closes is gone at once for the keyboard and for screen readers: only a copy is seen leaving.
  - **What is chosen**: the mark goes from one choice to the other in `Segmented`, `Tabs`, `AppBar` and `SideNav`.
  - **What changes place**: the rows of a `List` and the cards of a `Board` go to their new place. Changed on the way, they turn without a jolt.

  Nothing moves for a reader who asked the computer for less motion. It takes about 7 kB, compressed.
