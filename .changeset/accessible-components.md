---
'@industrieh/ui-styles': minor
'@industrieh/ui-react': minor
---

Every component follows WCAG 2.2, level AA, and is cleaner for it.

**Seen by everyone.** What is on has an outline, in `Segmented`, `Filters` and `Switch`, and what is set on a `Slider` is a bar. A bad day is a shorter bar in `HealthBars`, and the marks of `Tier` that are off are dots: nothing depends on a color. In the light theme, `ok-bar` and `warn-bar` are darker. The tokens answer when the computer asks for more contrast, and in the high contrast themes of Windows, where the focus is also seen on what is already chosen. Counters and avatars are seen again in an app that follows the light theme of the computer, without `data-theme`.

**Reached by everyone.** The first Tab of `AppBar` and `WindowBar` offers to skip them. A card of a `Board` also moves from its Move menu, without dragging. `Tabs` takes Home and End. The buttons of `Stepper` and `Dial` keep the focus when they turn off. `Dialog` opens on its first action, `Drawer` closes with Escape wherever the focus is, and `Toast` gives the focus back.

**Said to everyone.** A toast, the error of a field, a save bar, a card that moved, a launch that fails are read when they appear. The icon of a tone is read in a word, "To check". An object of a `Tree` says what it is attached to.

**On a phone, and zoomed in.** The search of `AppBar` goes below its name, the `note` of a `Page` stays, a wide table scrolls in its `Box`, a long `Dialog` keeps its buttons in sight, and what a finger aims at is 44px, on a tablet too. When the row of `AppBar`, `Tabs` or `WindowBar` is longer than the screen, the current one stays in sight. In these rows, in a `Board` and in a `Tree`, what the keyboard reaches is shown whole. The two buttons of a `SaveBar` stay together.

**Cleaner.** The focus ring is whole everywhere: the edges and the round corners of a box used to cut it, in lists, `Tabs`, `Stats`, `Accordion`, `Horizon` and `SideNav`. It no longer covers the choice next to it in `Segmented`, `Filters` and `DateField`, it goes around the whole tab in `WindowBar`, and it is whole on a field in error and at the bottom of the window. The nodes of a `Tree` that are outside the filter can still be read. `Launch` never cuts the name of a project, and its ring is whole when a folder is held over it. In `WindowBar`, the close button has its own place: it used to cover half of a short name, and closed the project of whoever clicked there to open it. The tabs no longer change width when the project changes. A row of `Stats` that is not full no longer ends with an empty cell.

New: `level` on `Box`, `iconLabel` on `ListRow`, `href` on the items of `SideNav`, `className` on `Progress`, and the class `ih-number` for the numbers of a table. An empty `label` keeps a `Progress` silent, next to a number that already says it.

To look at when you update:

- a `Toast` lasts 5 seconds at least, and 20 with an `action`, whatever `duration` says;
- the role of `Dialog` is `alertdialog`: a test that looks for `dialog` has to follow;
- the name of a value of `Horizon` starts with its label, "Mon, Monday, 1,640 visits", for whoever dictates what they see: a test that looks for the old name has to follow;
- titles follow their place: a `Box` inside a `Box` has an `<h3>`. Under a title of your own, give it its `level`;
- a `Page` inside another one is a `<div>` with an `<h2>`;
- on a wide screen, the content of `AppBar` lines up with the `Page` below.
