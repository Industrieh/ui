---
'@industrieh/ui-styles': minor
'@industrieh/ui-react': minor
---

What leaves the page gives the focus back, a button in a `Tooltip` answers to the keyboard, a form that is refused says why, and numbers are written in the language of the app. The components look the same, but for a `Checkbox` that is off.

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
