---
'@industrieh/ui-styles': patch
'@industrieh/ui-react': patch
---

The components were tried again with long words, on a phone, at the keyboard and in a theme with square corners.

**Combobox.** Tab to one that is out of the window opens its list: the browser scrolls to the field, and the list closed at once. It works with `scroll-behavior: smooth` too. What is typed also finds a name whatever its apostrophes, and with its tied letters written apart.

**Long words.** In an `Accordion`, what is on the right takes half of the row at most, as in a `ListRow`: a long value left one letter per line to the title. The message of a `Toast` keeps a width that can be read, and its buttons go below when there is no room for both. On a phone, a long number in a `Figure` is written smaller: it went out of its box.

**Horizon on a tablet.** In a small window, choosing a day moved all that is in the `Box` up, by as much as 11px, and it stayed there. A ray no longer crosses the words of the `Figure` above it either.

**A `wide` Page.** In a window wider than 1800px, the `AppBar` lines up with the page, like with any other. It went to the edges of the window.

**Square corners.** The ring of the keyboard follows the corners of the theme around a `Dial`, a value of a `Horizon` and a link in a text.

To look at when you update:

- without React, the buttons of a toast go in an `ih-toast__buttons`, after `ih-toast__text`, to go below it as one.
