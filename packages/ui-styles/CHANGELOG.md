# @industrieh/ui-styles

## 0.1.0-beta.1

### Minor Changes

- 1586949: Four more accents next to `violet`: `blue`, `teal`, `orchid` and `rose`. Each one is a file to import, `@industrieh/ui-styles/accents/teal.css`, with its HeroUI themes, `heroui.teal.css` and `heroui-native.teal.css`.

### Patch Changes

- dbbd6f8: The README says to install with `@beta`, which gives the latest beta, and links the site with every component.
- 00cfadd: `Dialog` stays centered in an app on Tailwind 4, whose reset used to push it into the top left corner.
- 36920c0: On a phone, buttons, options and settings menus are 44px high, as the guidelines say: they stayed at 36px. A `Toast` no longer breaks its text at half the width of the screen.

## 0.1.0-beta.0

### Minor Changes

- adab050: `AppBar` and `WindowBar` take a `logo`, to show another one than the skull. `null` shows none.
- 454760a: First version: the Industrieh design system, its web components and their desktop part.
