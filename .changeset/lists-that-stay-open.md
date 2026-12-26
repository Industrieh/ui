---
'@industrieh/ui-styles': patch
'@industrieh/ui-react': patch
---

The list of a `Combobox` stays open, what opens from a dark screen is dark, and `Stats` no longer cuts a word anywhere.

**Combobox.** Its list closed as soon as it opened when the page could scroll and the current choice was further down than what the list shows. It also closed on the way down with the arrows, and with Page Down. What is typed when the reader comes to the field, or opens the list with its button, now takes the place of the text of the last choice: "30" after "Choice 02" gave "Choice 0230", and no result. A second click still puts the cursor in the text, and nothing is selected when the focus comes back by itself, after a `Dialog` for example.

**Lists.** In `Select`, `Combobox` and `Menu`, the list itself scrolls, no longer the frame around it. A `Select` opens with its current choice in sight, when it could be just below the edge, and Page Up and Page Down go by what the list shows at once.

**Box screen.** In the light theme, what opens from a `Box screen` or from a `Launch` is dark, as they are: the list of a `Select` or of a `Combobox`, the calendar of a `DateField`, a `Menu`, a `Tooltip`. The same goes for any part of a page with its own `data-theme`.

**Stats.** On a phone, a word that does not fit next to its icon goes below it, whole: "Dependencies" was cut in "Dependenci" and "es". Only a word longer than its place is still cut in two.

To look at when you update:

- if you put a soft hyphen in a name of `Stats` to choose where it is cut, you can take it out;
- without React, the name of a number goes in a `<span>`, next to its icon, inside `ih-stats__name`. Without it, a name of several words goes below its icon.
