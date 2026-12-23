# @industrieh/ui-react

## 0.1.0-beta.2

### Minor Changes

- 6582ca2: New: `Tier`, a level among a few (C, B, A, S) told by a count of marks, without color. `Identity`, who something belongs to: a swatch of one of five identity colors, then the name. The colors are new tokens, `identity-1` to `identity-5` (`var(--ih-identity-1)`, `bg-identity-1`), kept away from the states and the eye of the logo.

  `Progress` takes `size="small"`, for one bar on each row of a list, and `limit`, a mark at a ceiling the bar cannot go past.

  Three icons: `pause`, `hidden` and `exit`, for the states that have nothing to report.

### Patch Changes

- Updated dependencies [6582ca2]
  - @industrieh/ui-styles@0.1.0-beta.2

## 0.1.0-beta.1

### Patch Changes

- dbbd6f8: The README says to install with `@beta`, which gives the latest beta, and links the site with every component.
- 1b02252: Every prop now has a description, shown by the editor while typing. `CounterProps` and `ListProps` are exported, like the props of the other components.
- Updated dependencies [dbbd6f8]
- Updated dependencies [00cfadd]
- Updated dependencies [1586949]
- Updated dependencies [36920c0]
  - @industrieh/ui-styles@0.1.0-beta.1

## 0.1.0-beta.0

### Minor Changes

- adab050: `AppBar` and `WindowBar` take a `logo`, to show another one than the skull. `null` shows none.
- 454760a: First version: the Industrieh design system, its web components and their desktop part.

### Patch Changes

- Updated dependencies [adab050]
- Updated dependencies [454760a]
  - @industrieh/ui-styles@0.1.0-beta.0
