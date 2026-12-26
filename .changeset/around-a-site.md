---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

What goes around the pages of a site: `SideNav` on a phone, `ThemeSwitch` and `Footer`.

- **`SideNav` folds where there is no room for a column.** From 281px wide, on a phone for example, it is a box that shows the current page. It opens on the list, and closes once a page is chosen. In a column, nothing changes. If your app showed a `Select` in its place on a phone, take it off, and show the `SideNav` everywhere.
- `ThemeSwitch` lets the reader choose between dark and light. It writes `data-theme` on `<html>`, and the browser keeps the choice for the next visit, under `ih-theme`. [Get started](https://industrieh.github.io/ui/#/start) has the script that puts it on before the page shows. With `value` and `onChange`, the app keeps it instead.
- `Footer` is the end of every page of a site: a word on the left, a few `links` on the right.

`TableOfContents` becomes a box from 281px too, where it was 261.

Without React, the classes are `ih-footer`, with `ih-footer__text`, `ih-footer__links` and `ih-footer__link`. A `SideNav` written by hand keeps working, and stays a list on a phone.
