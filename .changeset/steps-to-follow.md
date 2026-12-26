---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

Three more components for a page of docs: `Steps`, `Preview` and `Pager`, in `@industrieh/ui-react/docs`.

- `Steps` holds a `Step` for each thing to do in order: its number, which comes by itself, a title, then a text to read as in a `Prose`. With an `id`, the title is the link to its place, and can go in a `TableOfContents`.
- `Preview` shows something that runs and its code, in one frame. With `tabs`, a long code has a tab of its own. With `flush`, a picture goes to the edges. `caption` says what to look at.
- `Pager` leads to the page before and to the page after, by their titles. Screen readers hear which one it is.

Without React, the classes are `ih-steps`, with an `ih-step` for each one, `ih-preview` and `ih-pager`.
