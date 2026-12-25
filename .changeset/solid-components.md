---
'@industrieh/ui-styles': minor
'@industrieh/ui-react': minor
---

The whole code was reviewed. With the usual content the components look the same, and they no longer trip over what an app gives them sooner or later.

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
