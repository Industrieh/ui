# @industrieh/ui-styles

## 0.1.0-beta.6

### Minor Changes

- 183f0e1: What an app with many settings, on a phone too, was missing: parts that open and close, an order to set, controls that do not apply, and its pages under the thumb.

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

- 73ccbba: The style of the charts of `@industrieh/ui-charts`, a new package.

  - Two variables for a theme: `--drop-shadow-chart`, a light around the lines, and `--opacity-chart`, how solid the bars are. Blade Runner takes the first one, Glass the second. A theme without them changes nothing.
  - In Blade Runner, Glass and Zen, the identity colors 3 and 4 are now told apart by a colorblind reader.
  - `@industrieh/ui-react/kit` is for the other packages of Industrieh, not for an app: it can change with any version.

## 0.1.0-beta.5

### Minor Changes

- 3fae704: The theme Blade Runner is a neon one now. Pink for what you can do, cyan for what is chosen, a warm cream for the text, at night when it is dark, at dawn when it is light. The buttons are round like the tube of a sign, and the main one glows. The drawing behind the page is gone: a pink light above and a cyan one below take its place. An app that imports it changes nothing, and gets the new look.

  Three more variables that any theme can change. The default theme does nothing with them:

  - `--shadow-action`: around the primary button and a switch that is on;
  - `--shadow-current`: in the current tab and the current page of a menu;
  - `--text-shadow-title`: around the title of a page and a figure.

- 6852dbd: What an app made for the phone was missing: a row to press, a choice to compare, the bars of a screen for one task, and the edges of the phone.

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

- de5eea1: A theme to import, Zen, for the apps where people work all day. Plain surfaces, thin lines, small corners, the font of the computer, and a single color, an indigo, for the action and for what is chosen. Dark is a deep slate, just short of black. Light is white on a pale gray.

  ```css
  @import 'tailwindcss';
  @import '@industrieh/ui-react/styles.css';
  @import '@industrieh/ui-styles/tailwind.css';
  @import '@industrieh/ui-styles/themes/zen.css';
  ```

  The five accents go over it, for an app that wants another color than the indigo: import `accents/teal.css`, for instance, after the theme.

  The default theme does not change, and an app that does not import this one gets nothing of it. Like any theme, it takes Tailwind 4.

## 0.1.0-beta.4

### Minor Changes

- d4ca004: What a page to read needs first: `Link`, `CodeBlock`, `Callout`, and six icons.

  **Link.** `<Link href="/runs">` in a text goes through the `navigate` of `UiProvider`, as the links of the components do. Another site, a new tab, a file or a place in the page stay with the browser. It takes everything else that an `<a>` takes.

  **A new entry, `@industrieh/ui-react/docs`**, for a site of docs or a guide in an app. An app that does not import it does not load what colors the code.

  - `CodeBlock` shows a code with the color of each kind of word, under the name of its file, and copies it. It reads TypeScript, JavaScript, JSX, CSS, HTML, JSON and commands. Another language stays plain.
  - `Callout` is a note or a trap next to the text: `info`, `warn` or `danger`. Bare tags have a look there, a list or a code as well as a paragraph. Screen readers read it in its place and never announce it, unlike a `Notice`.

  **Icons.** `play`, `github`, `link`, `menu`, `book` and `arrow-left`.

  **An `Icon` in a paragraph or in a link stays in its line.** It went to a line of its own. If you had a class to keep it there, you can take it out.

  `@industrieh/ui-react` now depends on `sugar-high`, which colors the code and has no dependency itself.

  Without React, the classes are `ih-code` and `ih-callout`, whose text is also an `ih-prose`.

- 340e15d: `CommandPalette`: any page or action of the app, by typing a part of its name.

  ```tsx
  <AppBar name="atlas">
    <CommandPalette
      label="Search the docs"
      items={[
        { label: 'Install', href: '/install' },
        {
          label: 'With npm',
          detail: 'Install',
          href: '/install#npm',
          searchOnly: true,
        },
      ]}
    />
  </AppBar>
  ```

  It is a button for the bar, only an icon on a phone, and it answers to Ctrl K, or Cmd K on a Mac: if your app gives this key to something else, change one of the two. The words are found in any order, without accents or capitals, and the best answer comes first. `searchOnly` keeps an item out of the list until something is typed. With `onSearch`, the app searches by itself, on a server for example.

  Without React, the classes are `ih-palette-button` and `ih-palette`.

- 580156c: What goes around the pages of a site: `SideNav` on a phone, `ThemeSwitch` and `Footer`.

  - **`SideNav` folds where there is no room for a column.** From 281px wide, on a phone for example, it is a box that shows the current page. It opens on the list, and closes once a page is chosen. In a column, nothing changes. If your app showed a `Select` in its place on a phone, take it off, and show the `SideNav` everywhere.
  - `ThemeSwitch` lets the reader choose between dark and light. It writes `data-theme` on `<html>`, and the browser keeps the choice for the next visit, under `ih-theme`. [Get started](https://industrieh.github.io/ui/#/start) has the script that puts it on before the page shows. With `value` and `onChange`, the app keeps it instead.
  - `Footer` is the end of every page of a site: a word on the left, a few `links` on the right.

  `TableOfContents` becomes a box from 281px too, where it was 261.

  Without React, the classes are `ih-footer`, with `ih-footer__text`, `ih-footer__links` and `ih-footer__link`. A `SideNav` written by hand keeps working, and stays a list on a phone.

- cc177bb: A theme to import, Blade Runner. When it is dark, a street of Los Angeles in the rain. When it is light, a farm under a gray sky, and its yellow tent. Square corners, orange and cyan at night, black and yellow by day.

  ```css
  @import 'tailwindcss';
  @import '@industrieh/ui-react/styles.css';
  @import '@industrieh/ui-styles/tailwind.css';
  @import '@industrieh/ui-styles/themes/blade-runner.css';
  ```

  The default theme does not change, and an app that does not import this one gets nothing of it. Like any theme, it takes Tailwind 4. The background is drawn in CSS, without an image to load.

- 896b990: A theme to import, Glass. Clear panels with a bright edge, black and white, on a soft light, in light and in dark. What opens above the page, a menu, a drawer or a toast, blurs what is behind it.

  ```css
  @import 'tailwindcss';
  @import '@industrieh/ui-react/styles.css';
  @import '@industrieh/ui-styles/tailwind.css';
  @import '@industrieh/ui-styles/themes/glass.css';
  ```

  The default theme does not change, and an app that does not import this one gets nothing of it. Like any theme, it takes Tailwind 4.

- 2e3533d: An app can have its own theme, in one file of plain Tailwind 4. The components look the same without one.

  **One file.** `@industrieh/ui-styles/theme.css` is the default theme: every variable that a theme can change, with its value and what it is for. Copy it in your app, change what you want, and import it after the styles. To change theme, replace the file.

  ```css
  @import 'tailwindcss';
  @import '@industrieh/ui-react/styles.css';
  @import '@industrieh/ui-styles/tailwind.css';
  @import './theme.css';
  ```

  ```css
  @theme {
    --color-block: light-dark(#fffdf8, #1f1b18);
    --radius-block: 6px;
    --shadow-block: 0 2px 8px rgb(0 0 0 / 0.12);
  }
  ```

  `light-dark()` holds the color of the light theme, then the one of the dark theme. A line that is left out keeps its default value. The list is closed: colors, radii, shadows, fonts, the image behind the page, and the blur behind what opens. The spaces, the sizes and the motion are the same in every theme. An accent goes over a theme, and what the reader asks of their computer, more contrast or a high contrast theme, goes over both. It takes Tailwind 4, and it does not reach the themes of HeroUI.

  **New tokens**, with the values that the components already had: `window`, `screen`, `above`, `dialog`, `toast`, `tooltip`, `backdrop` and `counter` for the colors, `radius-round`, `shadow-block`, `shadow-above` and `shadow-drawer`, `background-image-page` and `blur-above`. Each one that Tailwind knows is a class: `bg-above`, `rounded-round`, `shadow-above`, and `backdrop-blur-above` once a theme sets the blur.

  To look at when you update:

  - `--ih-shadow` is now `--ih-shadow-above`.
  - The colors are written with `light-dark()`. Vite translates it for older browsers. An app that serves the CSS as it is needs Chrome 123, Safari 17.5 or Firefox 120.
  - An app that sets `--ih-…` on `:root` still wins over the defaults. With Tailwind, write a theme instead.

- ac964ea: A whole page of docs: `Prose`, `TableOfContents` and `PropsTable`, in `@industrieh/ui-react/docs`.

  - `Prose` is a text to read. It gives a look to the bare tags it holds: titles, paragraphs, lists, quotes, small tables, blocks of code, and what is in a list or in a quote. What Markdown gives goes in as it is, a list of things to do included, a component keeps its own look there, and a class of the app wins. `aside` goes on the right of the text, and above it when there is no room.
  - `Heading` is a title of that text which is also the link to its place, and `Code` a word of code in a sentence.
  - `TableOfContents` lists the parts of the page and marks the one being read. In a column it stays in sight. In a wider place, above the text or on a phone, it is a box to open. A part that is chosen gets the focus, so that the keyboard goes on from there.
  - `PropsTable` shows the props of a component, the options of a function or the fields of an object. In a narrow place, the cells of a row are stacked.

  When the router of your app keeps its own addresses after the `#`, `hrefOf` of `Prose` gives the ones of the parts.

  **A new size of text, `article-title`**, 40px, for the title of a page to read. A screen of an app keeps its `page-title` of 24px.

  Without React, the classes are `ih-prose`, on the element that holds the text, `ih-inline-code` and `ih-props`.

- 47b945d: Three more components for a page of docs: `Steps`, `Preview` and `Pager`, in `@industrieh/ui-react/docs`.

  - `Steps` holds a `Step` for each thing to do in order: its number, which comes by itself, a title, then a text to read as in a `Prose`. With an `id`, the title is the link to its place, and can go in a `TableOfContents`.
  - `Preview` shows something that runs and its code, in one frame. With `tabs`, a long code has a tab of its own. With `flush`, a picture goes to the edges. `caption` says what to look at.
  - `Pager` leads to the page before and to the page after, by their titles. Screen readers hear which one it is.

  Without React, the classes are `ih-steps`, with an `ih-step` for each one, `ih-preview` and `ih-pager`.

### Patch Changes

- c9f3774: The list of a `Combobox` stays open, what opens from a dark screen is dark, and `Stats` no longer cuts a word anywhere.

  **Combobox.** Its list closed as soon as it opened when the page could scroll and the current choice was further down than what the list shows. It also closed on the way down with the arrows, and with Page Down. What is typed when the reader comes to the field, or opens the list with its button, now takes the place of the text of the last choice: "30" after "Choice 02" gave "Choice 0230", and no result. A second click still puts the cursor in the text, and nothing is selected when the focus comes back by itself, after a `Dialog` for example.

  **Lists.** In `Select`, `Combobox` and `Menu`, the list itself scrolls, no longer the frame around it. A `Select` opens with its current choice in sight, when it could be just below the edge, and Page Up and Page Down go by what the list shows at once.

  **Box screen.** In the light theme, what opens from a `Box screen` or from a `Launch` is dark, as they are: the list of a `Select` or of a `Combobox`, the calendar of a `DateField`, a `Menu`, a `Tooltip`. The same goes for any part of a page with its own `data-theme`.

  **Stats.** On a phone, a word that does not fit next to its icon goes below it, whole: "Dependencies" was cut in "Dependenci" and "es". Only a word longer than its place is still cut in two.

  To look at when you update:

  - if you put a soft hyphen in a name of `Stats` to choose where it is cut, you can take it out;
  - without React, the name of a number goes in a `<span>`, next to its icon, inside `ih-stats__name`. Without it, a name of several words goes below its icon.

- 5df025d: The components were tried again with long words, on a phone, at the keyboard and in a theme with square corners.

  **Combobox.** Tab to one that is out of the window opens its list: the browser scrolls to the field, and the list closed at once. It works with `scroll-behavior: smooth` too. What is typed also finds a name whatever its apostrophes, and with its tied letters written apart.

  **Long words.** In an `Accordion`, what is on the right takes half of the row at most, as in a `ListRow`: a long value left one letter per line to the title. The message of a `Toast` keeps a width that can be read, and its buttons go below when there is no room for both. On a phone, a long number in a `Figure` is written smaller: it went out of its box.

  **Horizon on a tablet.** In a small window, choosing a day moved all that is in the `Box` up, by as much as 11px, and it stayed there. A ray no longer crosses the words of the `Figure` above it either.

  **A `wide` Page.** In a window wider than 1800px, the `AppBar` lines up with the page, like with any other. It went to the edges of the window.

  **Square corners.** The ring of the keyboard follows the corners of the theme around a `Dial`, a value of a `Horizon` and a link in a text.

  To look at when you update:

  - without React, the buttons of a toast go in an `ih-toast__buttons`, after `ih-toast__text`, to go below it as one.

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
