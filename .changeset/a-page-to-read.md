---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

What a page to read needs first: `Link`, `CodeBlock`, `Callout`, and six icons.

**Link.** `<Link href="/runs">` in a text goes through the `navigate` of `UiProvider`, as the links of the components do. Another site, a new tab, a file or a place in the page stay with the browser. It takes everything else that an `<a>` takes.

**A new entry, `@industrieh/ui-react/docs`**, for a site of docs or a guide in an app. An app that does not import it does not load what colors the code.

- `CodeBlock` shows a code with the color of each kind of word, under the name of its file, and copies it. It reads TypeScript, JavaScript, JSX, CSS, HTML, JSON and commands. Another language stays plain.
- `Callout` is a note or a trap next to the text: `info`, `warn` or `danger`. Bare tags have a look there, a list or a code as well as a paragraph. Screen readers read it in its place and never announce it, unlike a `Notice`.

**Icons.** `play`, `github`, `link`, `menu`, `book` and `arrow-left`.

**An `Icon` in a paragraph or in a link stays in its line.** It went to a line of its own. If you had a class to keep it there, you can take it out.

`@industrieh/ui-react` now depends on `sugar-high`, which colors the code and has no dependency itself.

Without React, the classes are `ih-code` and `ih-callout`, whose text is also an `ih-prose`.
