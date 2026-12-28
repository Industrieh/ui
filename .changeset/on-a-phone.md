---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

What an app made for the phone was missing: a row to press, a choice to compare, the bars of a screen for one task, and the edges of the phone.

**New components**

- `RadioGroup`: one choice in a list, with a second line, and values on the right. The whole row can be pressed, and the arrow keys go from one to the next. `disabled` is the reason why a choice is off, and is written below it.
- `ScreenBar`: the top of a screen that takes the whole window. A back or a close button, the title on one line, a few icons, and room below for what has to stay in sight.
- `ActionBar`: the bottom of the same screen. A back button, a few words on where the reader is, read out loud when they change, and one action.
- `StepNav`: three to five steps, with the ones that are done, the current one, and the ones that can be opened. Five of them fit on a phone of 320px.
- `Table`: a table that scrolls on its side wherever it is, in a `Drawer` or between two boxes. The keyboard reaches it when it has to. The class `ih-table` still works on a `<table>` of your own, and still scrolls alone in a flush `Box`.

**New in what was there**

- `ListRow` takes `onSelect`: its title is then a real button that covers the row, and what is in `aside`, like a `Stepper`, still works on its own. `selected` marks the current row.
- `Stats` takes `variant="plain"`: the name and the number side by side, a line between two of them, no frame and no icon. `tone` colors the number.
- A `Drawer` takes the whole width of a phone, up to 600px, unless it is `inline`.
- `Drawer`, `Dialog`, `AppBar`, `Page`, `Footer`, `SaveBar`, `Toast` and `CommandPalette` stay away from the notch and from the home bar of a phone. For that, the page has to go up to the edges: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`. Without `viewport-fit=cover`, nothing changes.

**Corrected**

- What was reached with Tab could be hidden under a `SaveBar`. It now stops above it.
- A `Toast` covered the buttons of a `SaveBar`. It now comes above it.
- Next to a button on the right of a `ListRow` with an `href`, a press opened the link. It now does nothing.

Without React, the classes are `ih-screenbar`, `ih-actionbar`, `ih-stepnav`, `ih-radios`, `ih-table-scroll`, `ih-stats--plain`, `ih-row__button` and `ih-row--on`.
