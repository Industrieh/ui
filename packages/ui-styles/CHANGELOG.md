# @industrieh/ui-styles

## 0.1.0-beta.3

### Minor Changes

- ead608b: Every component follows WCAG 2.2, level AA, and is cleaner for it.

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

- 9ba4b36: Four colors for blocks of code: `code-keyword`, `code-string`, `code-name` and `code-property` (`var(--ih-code-keyword)`, `text-code-keyword`). Readable in both themes, and away from the green, amber and red of the states.
- 489a572: What leaves the page gives the focus back, a button in a `Tooltip` answers to the keyboard, a form that is refused says why, and numbers are written in the language of the app. The components look the same, but for a `Checkbox` that is off.

  **Tooltip.** A `Button` with an `onClick` inside a `Tooltip` answers to Enter and to Space. Only a click worked.

  **Focus.** What leaves the page gives the focus back to where it was before: a `SaveBar` once it is saved, a `Notice`, an `EmptyState`, the buttons of a `Launch`, the button of a `Notice` or of a `Toast` that leaves alone, a `Drawer` or a `Dialog` closed by a choice in a `Menu` or a `Select` inside it. Where only an item leaves, another one takes it: the next tab of a `WindowBar`, the next row of an `Accordion`, the tab that `Tabs` shows instead. So it is when a `Dialog` asked first, when the app disabled the button while it was saving, and when the reader is in another window meanwhile. A `Dialog` or a `Drawer` opened from a `Menu`, a `Select` or a calendar gives it back to what opened that list, and to the card of a `Board` that changed column meanwhile. When the answer to a `Dialog`, or a choice in a `Menu` or a `Select`, removes the button that it came from, like "Delete" in a row, the `Drawer` or the `Dialog` that it was in takes the focus. Nothing had it any more in all these cases. When a `Combobox` leaves with the choice made in it, the next Tab goes on from there, no longer from the top of the page. The page, and the `Board` itself, only scroll to a card that the reader has just moved, and the `onFocus` of the app does not hear the focus come back.

  **Fields that get the focus back.** After a `Dialog` or a `Toast`, a `Combobox` suggests its choices again to a reader who types in it. A `DateField` shows which part has the focus, and puts a day that does not exist right, like 31 February.

  **Dialog.** Opened from a `Menu`, a `Select` or a `DateField`, it takes the focus wherever it is drawn. In `<body>` itself, as an app made with Next.js can do, or from a menu in another `Dialog`, nothing had it. And when the app opened it by itself while such a list was open, none of its buttons answered.

  **Drawer.** It no longer takes the focus from the field that the reader is in when `inline` comes off, nor from a field that has `autoFocus`. It also gives it back when it opened while the reader was in another window, and when they were in a frame inside it, like the page of a bank.

  **Forms.** A form whose `Combobox` or `DateField` shows an `error` can be sent again: as long as the error was there, the browser refused the form, whatever was filled in. When the day that was typed is before `min` or after `max`, the `DateField` says so, "Choose a day from 15 December 2026", in English and in French: the form did not leave, and nothing told why.

  **Checkbox.** `partial` stays as long as the app gives it: a click used to take the mark off. With `disabled`, the box and its text turn gray: it looked like any other box, and answered nothing.

  **Numbers.** `Counter`, `Segmented`, `Stats`, `Board` and `Tree` write a number in the language of the app, "1,240" or "1 240", as `Stepper` and `Horizon` do. A text is shown as it is. Six decimals show at most. `Stepper`, `Slider`, `Dial`, `Figure` and `Horizon` stopped at three: a setting that moves by 0.0005 showed the same number twice.

  **`onChange`** is no longer called with the value that is already there, by `Segmented`, `Tabs`, and the button that puts a `Stepper` back.

  **Around the components.** A `<dialog open>` of the app that is only laid in the page, like a cookie banner, no longer keeps Escape from closing a `Drawer`, and no longer takes the words that are said to screen readers. These words are now heard while a list is open, and no longer make a page as tall as the window scroll by one pixel. The list of a `Select`, of a `Combobox` or of a `Menu` stays in the window, whatever the width of its field: a choice that is too long takes two lines. An `Avatar` whose `name` is made of spaces is nobody.

  **Tailwind.** The `dark:` classes follow the computer when `<html>` has no `data-theme`, as the colors do. They never applied there.

  To look at when you update:

  - if you counted on a click to take `partial` off, take it off in `onChange`;
  - a click on a button in a `Tooltip`, and the keys pressed on it, now reach what is around it, like a row that has an `onClick`. It was already so without a `Tooltip`. To keep the click on the button: `onClick={(e) => { e.stopPropagation(); remove() }}`;
  - a number given to a `Counter` or to `Stats` gets the separators of the language. To keep it as it is, like a year or a version, give a text: `value={String(year)}`;
  - a number that comes from a division, in a `Figure` for example, can show six decimals in place of three. Round it before you give it;
  - Tailwind can no longer make the opposite, `not-dark:`. Write the light value alone, and the dark one with `dark:`.

- 2804731: The whole code was reviewed. With the usual content the components look the same, and they no longer trip over what an app gives them sooner or later.

  **What is not there yet, or no longer.** `Tabs` shows its first tab when the current one is gone, and nothing at all without items. `Segmented` without options no longer fails, and its first one is on when they come later. A `Box` whose title comes later keeps what it holds. `HealthBars` without days, `Launch` without a chosen name or `Timeline` with a `today` outside of its days are drawn right. `Horizon` lights the highest value when the values arrive or change, until the reader picks one. Every node of a `Tree` is shown, even when its parent is missing, or when two nodes are each other's parent. An app that gives its language to `UiProvider` a moment later keeps its state. Names that are still empty, twice in a `Stats`, a `Tree` or a `SideNav`, no longer make React complain.

  **Links.** With the `navigate` of `UiProvider`, every link of the components changes the page without loading it again: the ones of `AppBar`, `SideNav`, `Stats`, `ListRow` and `Button`, and no longer only the ones of a `Menu`. A new tab, another site, a download and a place in the same page are left to the browser. An address written in full, `https://` and the site of the app, leads there too. Tried with React Router and with Next.js.

  **`null`, `false` and `0`.** `count={n > 0 && n}`, or a `null` that comes from a server, leaves nothing behind: `Box`, `ListRow`, `SideNav`, `Board`, `Tree`, `Segmented` and `Tier` drew an empty element, a counter for example. A content of `0` has the style of any other. A `value` of `null` is no value for `Dial`, `Slider` and `Stepper`, and so are a `limit` and a `reset` of `null`.

  **Numbers.** `Stepper` counts by tenths without `0.30000000000000004`. `Dial` never leaves its steps, and stays at its end when it is turned too far, instead of jumping to the other one. A `Slider` out of its range, a range of a single value, a `Progress` with a `total` below 1, a `Horizon` and a `Timeline` with values below 1 are drawn right. The first value of a `Stepper`, a `Slider` and a `Dial` is in its range. A long number stays whole in a `Dial`, a bit smaller, and only the main button of the mouse turns it.

  **Keys and focus.** Alt and an arrow go back to the page before, in `Tabs` and in `Board` too. While a word is being composed, in Japanese for example, Escape takes the word back and closes nothing. One Escape closes one thing, the one on top: a `Dialog` opened from a `Drawer` closes alone. What is typed in a tab of `Tabs` no longer shows in the next one. "Skip to the content" also goes to a `Launch`, and never to a title above the bar.

  **Dialog.** What opens from it, the list of a `Select` or of a `Combobox`, a calendar, a `Menu`, a `Tooltip`, opens above it: it was behind, out of reach. With `inline` and closed, it shows nothing. With two of them open, what is said goes to the last one.

  **Board and Toast.** A card is announced once the app has moved it: a move that takes a moment is said at the right time, and one that is refused is not said. The focus goes with the card, whoever moves it. The column lit under a dragged card is no longer lit once the card has left the board, and a card that the app moves meanwhile is let go. A `Toast` waits while the focus is in it, even when the pointer leaves, and for whoever is in another window when it appears. It no longer stays for good when its button leaves the page under the pointer, and `duration={Infinity}` no longer closes it at once.

  **Rows.** Everything that can be pressed in a `ListRow` answers, and shows the focus itself. A link in `tags` took every press of the row, a check box or a link elsewhere in it never got theirs. A row whose `title` holds a link of the app can be pressed as a whole, like one with an `href`. What is on the right takes half of the row at most, then wraps: a long status no longer squeezes the name.

  **Long words and edges.** A word longer than its place, an address or a hash, is cut in two instead of going out of its box. A number never is. The words above a ray of `Horizon`, `Timeline` or `Launch` stay in the drawing when that ray is near an edge. The name of a column of a `Board` and the `placeholder` of a `Select` end with an ellipsis, the buttons of a `SaveBar` wrap when they lack room. In the header of a `Box`, two buttons in the `aside` stay together, on the right, and go below the title when both do not fit.

  **What an app writes in a component keeps its own look.** The style of a component stops at what it draws: a list in an `Accordion`, a `<strong>` in an `EmptyState` or a paragraph in a `Setting` no longer take it, and a field in a `Dialog` opened from an `AppBar` no longer gets the size of its search.

  **Fields.** An empty `error` is no error: the `hint` stays. `Field` keeps the `aria-describedby` of the app next to its own note. Clearing a form no longer gives the text `"null"` to the `onChange` of a `Select`. A `Select` still sends the choice it shows after its form was reset, as React does after each `action`: it sent nothing. A `ref` on a `Checkbox` no longer breaks `partial`. What opens under a `Select` or a `Combobox` is as wide as the field, no longer 14px more.

  **Callbacks.** `onClose`, `onAdd`, `onSave`, `onDiscard` and the `onSelect` of an `AppBar` or of a `Toast` are called with nothing, as their types say, and no longer with an event.

  **Types.** `Button` takes a `ref`, to a button or to a link. The `value` of `Select` takes `null`: nothing chosen yet.

  To look at when you update:

  - TypeScript refuses `busy` on a `Button` with an `href`: it never stopped the link. Take it out;
  - if you give `navigate` to `UiProvider`, take the navigation out of the `onSelect` of a page that has an `href`: it would happen twice;
  - an item of `AppBar` without `href` is a button, no longer a link to `#`: a test that looks for a link has to follow;
  - the button that puts a `Stepper` back is named "Back to the start, Zoom", and the list of a `WindowBar` "Open projects": the same for a test that looks for the old names;
  - the `column` of a node of a `Tree` has to be on the right of the one of its parent. Otherwise, the node starts a tree of its own;
  - without React, `.ih-slider` reads `--ih-filled` instead of `--v`, and `.ih-board` reads `--ih-columns` instead of `--n`;
  - without React, the name of a row goes in an `ih-row__name`, inside `ih-row__title`: its link covers the row from there. The words above a drawing are an `ih-caption`, inside `ih-horizon__value` or `ih-launch__sky`;
  - without React, what is on the right of the header of a box goes in an `ih-box__aside`, to go below the title as one;
  - the classes `ih-row__main` and `ih-switch-only`, which had no style, are gone;
  - without React, the classes that no component used are gone too: `ih-link`, `ih-stack`, `ih-columns` and `ih-columns--side-400`, `ih-fill`, `ih-filters`, `ih-bar`, `ih-toolbar` and `ih-toolbar__end`, `ih-choices`, `ih-settings`, `ih-drawer__title`, `ih-figure--end`, `ih-wide-only`. If you wrote one, copy its rules from the version you have into your own styles, or use Tailwind. `ih-filter`, `ih-setting` and `ih-fill-warn`, `-info` and `-danger` stay.

## 0.1.0-beta.2

### Minor Changes

- 6582ca2: New: `Tier`, a level among a few (C, B, A, S) told by a count of marks, without color. `Identity`, who something belongs to: a swatch of one of five identity colors, then the name. The colors are new tokens, `identity-1` to `identity-5` (`var(--ih-identity-1)`, `bg-identity-1`), kept away from the states and the eye of the logo.

  `Progress` takes `size="small"`, for one bar on each row of a list, and `limit`, a mark at a ceiling the bar cannot go past.

  Three icons: `pause`, `hidden` and `exit`, for the states that have nothing to report.

## 0.1.0-beta.1

### Minor Changes

- 1586949: Four more accents next to `violet`: `blue`, `teal`, `orchid` and `rose`. Each one is a file to import, `@industrieh/ui-styles/accents/teal.css`, with its HeroUI themes, `heroui.teal.css` and `heroui-native.teal.css`.

### Patch Changes

- dbbd6f8: The README says to install with `@beta`, which gives the latest beta, and links the site with every component.
- 00cfadd: `Dialog` stays centered in an app on Tailwind 4, whose reset used to push it into the top left corner.
- 36920c0: On a phone, buttons, options and settings menus are 44px high, as the guidelines say: they stayed at 36px. A `Toast` no longer breaks its text at half the width of the screen.

## 0.1.0-beta.0

### Minor Changes

- adab050: `AppBar` and `WindowBar` take a `logo`, to show another one than the skull. `null` shows none.
- 454760a: First version: the Industrieh design system, its web components and their desktop part.
