---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

A whole page of docs: `Prose`, `TableOfContents` and `PropsTable`, in `@industrieh/ui-react/docs`.

- `Prose` is a text to read. It gives a look to the bare tags it holds: titles, paragraphs, lists, quotes, small tables, blocks of code, and what is in a list or in a quote. What Markdown gives goes in as it is, a list of things to do included, a component keeps its own look there, and a class of the app wins. `aside` goes on the right of the text, and above it when there is no room.
- `Heading` is a title of that text which is also the link to its place, and `Code` a word of code in a sentence.
- `TableOfContents` lists the parts of the page and marks the one being read. In a column it stays in sight. In a wider place, above the text or on a phone, it is a box to open. A part that is chosen gets the focus, so that the keyboard goes on from there.
- `PropsTable` shows the props of a component, the options of a function or the fields of an object. In a narrow place, the cells of a row are stacked.

When the router of your app keeps its own addresses after the `#`, `hrefOf` of `Prose` gives the ones of the parts.

**A new size of text, `article-title`**, 40px, for the title of a page to read. A screen of an app keeps its `page-title` of 24px.

Without React, the classes are `ih-prose`, on the element that holds the text, `ih-inline-code` and `ih-props`.
