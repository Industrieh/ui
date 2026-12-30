---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

What an app with many settings, on a phone too, was missing: parts that open and close, an order to set, controls that do not apply, and its pages under the thumb.

**New components**

- `TabBar`: three to five pages at the bottom of a phone, an icon above each name. Give the same pages to the `nav` of the `AppBar` next to it: a computer shows them at the top, a phone at the bottom. A `SaveBar` and a `Toast` stand above it.
- `SortableList`: rows to put in order, by dragging with a mouse or a finger, with two buttons on each one, or with the arrow keys. The new rank is said out loud, and the focus follows the row.
- `Explain`: a sentence or two about a word or a number, that open with a press, on a phone too.
- `SubNav`: the row of pages of an `AppBar`, on its own, for a second level. Each page has its address.

**New in what was there**

- `Box` and `Section` take `collapsible`, with `open`, `defaultOpen` and `onOpenChange`. Closed, a `summary` says what they hold, and `summaryTone` gives it a color and an icon. Several can be open at once.
- A `ListRow` with something in it opens below itself, with the same `open`, `defaultOpen` and `onOpenChange`.
- `Select` and `Combobox`: an option takes a `group`, the title it goes under. While typing, a group with nothing left goes away.
- `Segmented` and `Switch` take `disabled`, which is the reason itself, "Only for a site that is online", written next to the control. A `Setting` takes it too, and turns off its control, whatever it is.
- `Segmented`: an option takes an `icon`. With `iconOnPhone`, a phone only shows the icons.
- `Dialog` takes `onSubmit`, for a form of one to three fields: the first field gets the focus, Enter sends it, and the app gets what was typed.
- `Table`: when it scrolls, the name of each row stays in sight, as long as it is a `<th>`, and an arrow says that there is more.
- `Progress`: the tone `accent`, for a share that is neither good nor bad, and `busy`, for work whose end is not known.
- `Menu`: an item can be on or off, with `checked`, and be a choice among a few, with its `options`.
- `AppBar` takes `sticky`, to stay at the top while the page scrolls.
- `Stats` holds up to eight numbers.
- Eleven icons: `home`, `share`, `link-off`, `offline`, `shield`, `history`, `chart`, `sliders`, `dice`, `swords` and `arrow-down`.

**Without React**

- New classes: `ih-tabbar`, `ih-sort`, `ih-explain`, `ih-folding`, `ih-reason`, `ih-row-place`, `ih-table-frame` and `ih-appbar--sticky`.
- `ih-palette__group` and `ih-palette__title` are now `ih-options__group` and `ih-options__title`, in every list.
