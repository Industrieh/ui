# Decisions

What was chosen, what was ruled out, and why. A decision is never rewritten: a new one replaces it, with its date. The most recent is at the top.

## 2026-12-30: The charts are ours

The user wants a library of charts of their own, good-looking and animated, for the phone first and for the native apps later. They answered questions, then tried a prototype, and approved all of it. It replaces "Charts wait for a package of their own", below.

**No other library behind them.** Recharts, Visx or D3 bring their own look, their own size and their own way to move. What a chart computes is a few hundred lines. The user's choice: "we will make it ourselves".

**What they compute knows no browser**, in `src/core`, with its own entry. It gives numbers and paths, which `react-native-svg` reads too: only the drawing is left to make for a native app. Ruled out: a canvas, faster past thousands of marks, but blurred when a page is zoomed in, out of the reach of the styles, and drawn by hand on each side. A line of fifty thousand values only draws what a screen can show, about four points for each pixel.

**A package of its own, but its style is with the others.** An app without a chart does not load the code, and there is nothing to import. The tests of the styles, contrasts, tokens, a finger, hold for the charts too. The words and the formats come from `ui-react`, through `/kit`: an entry for our packages, not for an app. Ruled out: a second list of words, a second way to write a number.

**One strong bar, the others gray.** The user chose it on the prototype, over bars that all have the accent. Two lines get two identity colors, `muted` makes one gray. Lines are smooth, and never go past a value.

**What is read is on top, and in a small bubble.** The prototype had one or the other. The user kept the top, which a finger does not hide, and asked for the bubble with it. It never holds anything that the top does not. The name of a limit is on top too: written on the line, it hid the very peak that went past it.

**They move without `ui-motion`.** The user's choice, and the exception to its rule: that package moves components from the outside, by their classes, and a line that is drawn cannot be moved that way. `still` stops a chart, and so does a reader who asked for less motion.

**The keyboard goes along a range `<input>`**, which nobody sees. The browser gives the arrows, Page Up, Home, and a screen reader says each value as on a slider. Ruled out: keys of our own on the drawing, and a hidden table, long to go through.

**A `LiveChart` always has its button.** What moves for more than five seconds has to stop on demand (WCAG 2.2.2). Ruled out: a prop, that an app would forget.

**Two variables for the themes**, `drop-shadow-chart` and `opacity-chart`. The default theme has neither light nor transparency.

**The identity colors 3 and 4 changed in Blade Runner, Glass and Zen.** They were as light as each other, and the same color for a colorblind reader: 0.8 apart at worst, where 8 is the least. In a chart, two lines get them side by side. They are now at least 8 apart in every theme, and a test keeps it.

Not done, and not asked for: pies, radars, several units on one axis, a zoom with two fingers.

## 2026-12-30: What an app with many settings was missing

calc40k, about to leave shadcn, sent the list of what it lacks. The user asked for all of it, but for the charts. The names and the props are ours.

**Charts wait for a package of their own**, like `ui-motion`: the user's choice. Until then, calc40k keeps its own. A bar in several neutral shades, for the steps of an attack, is one of these drawings: `Progress` only gets one tone that is no state, `accent`. Ruled out: three shades of gray, which cannot stand 3:1 apart from each other and from the empty part of the bar.

**Every component that is added or changed gets its motion in the same change.** The user asked for it: an app that takes `ui-motion` should not find one that jumps. It is in [conventions.md](conventions.md) and in `CLAUDE.md`.

**What opens on its own is a `Box`, a `Section` or a `ListRow`**, with the same three props. `Accordion` stays for one row at a time. Ruled out: `multiple` on `Accordion`, whose `value` would be a text or a list; `<details>`, whose title loses its level.

**Closed, what it holds stays in the page, hidden.** An `Accordion` takes it away. Here it is often a form: a setting that goes back to its start because its box was closed would be a trap.

**The reason is the prop**, `disabled="Only in the fight phase"`, as in `RadioGroup`. A boolean would let it be forgotten. `Select`, `Combobox`, `Field` and `Button` keep theirs, a boolean: a `Setting` around them says the reason and turns them off. It does it with a `<fieldset>`: the browser knows how, for any control. Such a control leaves the way of Tab, as one of `RadioGroup` does. Ruled out: `aria-disabled`, which would keep a dozen stops that do nothing on a page of settings.

**`TabBar` and `AppBar` take the same pages, and the style shows one of them.** An app does not ask for the width of the window, and a server that draws the page does not know it. Ruled out: a prop on `AppBar` that sends its pages to the bottom, since the bar at the bottom comes last in the page and in the order of Tab.

**Two bars can be at the same edge.** Each one told its room in the same variable, and the last one to speak won. The one that goes the furthest counts now, and a `SaveBar` reads the room of the `TabBar` alone to stand on it.

**`SubNav` is a component, not `href` on `Tabs`.** Tabs and links do not have the same role, nor the same keys: the arrows change a tab, and do nothing on a link. It is the row of `AppBar`, on its own.

**`SortableList` follows the pointer by itself**, where `Board` leaves it to the browser. On a phone, the browser starts to drag after a long press, or never. Only the handle drags, so that a finger elsewhere scrolls the page. The keyboard has nothing of its own to learn: two buttons, and the arrows on them. Ruled out: the handle as a third button; the drag and drop of React Aria, where the keyboard has a mode to enter and to leave.

**A form in a `Dialog`, for one to three fields.** The rule was "only for a permanent deletion", and naming something had no place. More fields, or the values of an item, stay in a `Drawer`. It is `onSubmit` on `Dialog`, not another component: the same window, whose role, first focus and Enter change. It gives a `FormData`, so that an app does not have to hold each field.

**`Explain`, next to `Tooltip`.** One is pressed, the other is hovered, and only the first exists for a finger. Ruled out: a `Tooltip` that also opens with a press, on a button that already does something else.

**A wide `Table` keeps its names in sight**, by itself, as soon as each row starts with a `<th>`. Ruled out: one block per row on a phone, as in `PropsTable`. The numbers of two weapons would no longer be one above the other, and comparing them is what a table is for.

**The icons of games are in the set.** Swords and dice serve three of our apps. Ruled out: letting an app give its own drawing. Every `icon` of every component would have to take it, and the set would lose its single hand. A component about one game still has no place here.

**The check mark of a `Menu` is for two or three options.** More of them go in a `Drawer`, with `Setting` rows that say what each one does.

**The choices of a `Combobox` start again when a search begins.** React Aria copies its groups to filter them, and React reads both, original and copy, to measure what changed, while an app is being written. Reading the original throws, and the app fell. A test now runs with these measures on, for every component.

## 2026-12-30: Zen takes the accents

The user asked for several accent colors in Zen. It corrects "A theme keeps its own accent" of [2026-12-26](#2026-12-26-the-site-wears-the-themes-to-import), true of Glass and Blade Runner only.

**A theme takes the accents when all five can be read on it**, everywhere and on both sides. It is measured: Zen passes, Glass and Blade Runner do not. It stays all or nothing, so the list of the accents never changes from one theme to the next.

**The same five accents, not a set for Zen.** An app imports two files that exist. Ruled out: accents drawn for each theme, `zen-teal` and so on, a list that grows with every theme.

**An app still has one accent.** It chooses it once, for good. The color of Zen itself, the indigo, is the one it gets without importing any.

## 2026-12-30: The slate of Zen is darker

The user found the dark side too light, twice. The page is now about as dark as the one of GitHub. Every surface went down together, so that a box still stands out from the page. It replaces the lighter slate of [the first version](#2026-12-28-zen-the-theme-for-work), meant to tire less: do not suggest it again. Ruled out: plain black, where the shadow of a menu would no longer show.

## 2026-12-28: Zen, the theme for work

The user asked for a theme in the manner of GitHub, for work software, easy on the eye, that makes people want to work, and named it Zen. It replaces "Tried and not kept: GitHub" of [2026-12-26](#2026-12-26-blade-runner-2042-the-first-theme-next-to-the-default-one).

**The manner of GitHub, not its colors.** Kept from it: plain surfaces, a header a shade apart in each box, 1px lines, small corners, the font of the computer, no picture behind the page. Ruled out: its own grays, blue and green, which would make each app look like GitHub, and its green main button, since green means done here.

**A single color, the indigo of a Japanese dye**, for the action and for what is chosen. It is far from green, amber and red, so a state is the only other color on a screen. Blade Runner has two colors, one for each role: here the second one would be one more thing to look at.

**Dark is a slate, never black, and light is not all white.** A very strong contrast between the text and the page tires over a day. The texts stay above the 4.5 that every theme must reach.

**The font of the computer** is the one that the eye already reads all day, and there is nothing to load. In return, the theme does not look quite the same on Windows and on a Mac.

**The shadow of a box is barely there**, enough to lift it from the page in light. No light around the button nor the title: the three tokens of Blade Runner are for that, and only a plain shadow is used here.

## 2026-12-28: Blade Runner is a neon theme

The user asked for a neon and futuristic theme, from four pictures, and accepted that everything changes. It replaces the city in teal and the farm of [Blade Runner 2042](#2026-12-26-blade-runner-2042-the-first-theme-next-to-the-default-one). The name and the file stay.

**Nothing is drawn behind the page.** Two lights that go out slowly, pink above and cyan below: the neon is in the components. The first try was a whole street, with a huge pink sun, buildings, signs, lit windows, rain and a wet ground. The user turned it down, "too busy", and asked for something simpler. Ruled out too: the sun alone, whose edge still crossed the texts.

**Dark and light are the same place**, at night and at dawn. Not suggested again for light: the sun over the desert and the city in orange dust, turned down on 2026-12-26.

**Pink is what you can do, cyan is what is chosen**, as on the signs. Errors go from pink to a coral red, away from the action. The text is a warm cream rather than white: the light of a bulb.

**Buttons are pills**, since the glass of a sign never makes a corner. Ruled out: the square corners of before.

**Three tokens for the light**, `shadow-action`, `shadow-current` and `text-shadow-title`. A neon that lights nothing around it is a pink button, and a theme cannot style a component. They are for every theme, and off in the default one, whose rule stays: no glow. Ruled out: a light for each component, a list without an end.

## 2026-12-28: What an app made for the phone was missing

An app that is used on a phone first wrote ten things by hand on top of the beta 4. Five were corrections, five were components.

**A `Drawer` is as wide as the phone, up to 600px.** At 400px at most, it left a band of the page beside it, too narrow to be of any use. Ruled out: 760px, where the other rules for a phone start. A phone on its side is from 667 to 930px wide, and has room for the page beside the panel.

**The components know the edges of a phone**, with `env(safe-area-inset-…)`, wherever one of them touches an edge. It is 0 everywhere else, and in an app that does not ask for `viewport-fit=cover`: nothing moves there. A background goes up to the edge, and what it holds stays away from it. Ruled out: a prop, or a class for the app to add, that everybody would forget.

**What gets the focus is never under a bar.** `SaveBar` had a rule for that since the first versions, but the one of the focus ring, which came later, weighed more: two buttons out of three were hidden under it once reached with Tab. A bar now says how much room it takes, in a variable of the page, and the only rule left reads it. The bar is measured, since a text can take two lines and an app puts what it wants in a `ScreenBar`. Ruled out: a number written in the style for each bar, wrong as soon as its content changes; it only stays as a first value, and for the classes used without React. A `Toast` reads the same variable: it hid the buttons of the bar.

**`Stats` has a `variant`, `plain`**, for the numbers of one item. The name and the number are side by side, a line parts them from the next ones. The color goes to the number, as there is no icon to give it to, and an icon only shows if the app asks for one. Ruled out: another component, for the same list with the same data; the class of the app on `Stats`, which would have to undo most of its style.

**`Table` is a component.** It replaces the decision that a table is only a class: a `<table>` cannot scroll by itself, so a wide one was cut anywhere but alone in a flush `Box`. The component adds the element that scrolls, and the keyboard reaches it when there is something out of sight, as in `CodeBlock`. The class stays, for an app without React. Ruled out: `display: block` on the table, whose columns no longer fill the width; the scroll on whatever holds an `ih-table`, which would cut what opens from the rest of its content.

**A row does something with `onSelect`**, the name that the other components already use, and `selected` marks the current one. It is a real button, in the title, that covers the row: what is in `aside` stays out of it, so a `Stepper` or a button there still works on its own, which a button around the whole row would not allow. The current row is read as the current one, `aria-current`. Ruled out: `aria-pressed`, which says that a second press lets go of it, and a list of options, whose rows cannot hold a button.

**`RadioGroup` is made of the radio buttons of the browser**, not of React Aria: nothing opens, and the arrow keys, the group and the form come with the tag. Nothing is chosen at first unless the app says so. `disabled` is the reason itself, a text: the guidelines ask for one next to what is off, and a boolean would let it be forgotten. A form that is emptied keeps the choice that shows, since React empties it after each `action`.

**`ScreenBar` and `ActionBar` are two components**, not one screen that holds everything: a page for one item has the first without the second. The arrow is on the left and the cross on the right, where `Drawer` and `Dialog` have it. The title is on one line, so that nothing below moves from one screen to the next. The action is a `Button` that the app writes: it already knows how to be busy, off or dangerous. Ruled out: `AppBar` with a way back, whose logo, pages and search have no place on a screen for one task.

**A `ScreenBar` scrolls away in a window less than 400px high**, a phone on its side or a page zoomed in at 400%. Between two bars, there would be no room left to read. The `ActionBar` stays: it is the shorter one, and what the reader looks for.

**`StepNav` is not called `Steps`**, the name of the numbered instructions of a page to read, nor `Stepper`, the one that sets a number. The names share the width, and a short one leaves its room to a long one: five of them fit in 320px, in French too. Ruled out: the name of the current step alone on a phone, which hides what is left to do; a row that scrolls, which hides it too.

**When a way back leaves, the focus goes to what follows it in the bar.** On the first step of a task, the button that was just pressed is gone.

**Not here: what lays out a page**, a stack or two columns. An app does it with Tailwind, as before. Nor anything about one game or one trade.

**The fields already had 16px under a finger**, so that Safari does not zoom in, and the beta 4 has it on npm. Nothing kept it: a test does now.

## 2026-12-28: Motion is a package of its own

**An app chooses to move.** The user asked for an extension: `@industrieh/ui-motion` is one component to put in the app, and nothing in `ui-react` knows of it. Ruled out: a prop on each component, or motion in `ui-react` with a way to turn it off. Every app would load it.

**It works from outside.** It watches the page and sees what React changes before the browser draws it. The components keep their code, above all the one that gives the focus back, which took a long time to be right. In return, it knows them by their classes: a test says when one of these names is gone.

**What closes is gone at once, and a copy leaves.** Keeping the real one for the time of the motion would hold the focus and the keyboard, and each app would have to wait before it takes a component away. The copy is `inert` and hidden from screen readers.

**The CSS and Motion.** Three versions were compared on a page, and the user chose this one. The CSS alone does not move the rows of a list. AutoAnimate does not follow a card from a column to another, and is less smooth when a move is changed on its way. Also ruled out: GSAP, whose license is not a free one, react-spring and anime.js, which bring nothing here that Motion does not, and the View Transitions of the browser, which cover the page with a picture of it while they play.

**Of Motion, only the springs.** Its components would have to be written inside ours, and all that this needs weighs 64 kB. The browser can play a spring that Motion gives as a curve, and add a move to the one that is not over. It is the same look for about 7 kB. What it costs: a `Drawer` that follows the finger would need more.

**Nothing bounces, and what leaves is never slower than what comes.** From 100 to 280 ms, with the size and the distance. In an `Accordion`, both take the same time: a row closes as another one opens, and what is below goes straight to its place.

**The times are not tokens, nor part of a theme**, as before: they belong to the package, in two places, `styles.css` for what opens and closes, `src/times.ts` for what changes place.

**`ui-styles` is a dependency of the package, not a peer.** A peer that changes makes Changesets release a major version each time.

## 2026-12-27: One way to write every component

The review of what came since the beta 3 found the same thing written in several ways, and the same defect in components that do not share their code.

**The habits are on one page, [conventions.md](conventions.md)**, to read before writing or changing a component. `CLAUDE.md` sends Claude there. Ruled out: all of it in `CLAUDE.md`, which every session reads, even one that corrects a word; a rule in `.claude/`, loaded with the files of the components, which only Claude Code would read.

**What can be checked is checked**, and a star on the page says what is. These are tests, not rules of our own for the linter: they read the page itself, the types of the props and the style sheets. The rest is a habit, and only reading keeps it.

**A page says a thing once.** The list of what components share, and what a component owes to an app, went from [component-docs.md](component-docs.md) to the new page. The first one says what to do, in order, the second one how the code is written.

**One hook, `useModal`, for whatever blocks the page.** `Dialog` and `CommandPalette` each had a copy of the same lines: open it, give it the focus, listen to Escape, give the focus back.

## 2026-12-27: What the review since the beta 3 settled

**What is on the right of a name takes half of the row at most, or goes below it.** It was so in a `ListRow`. An `Accordion` follows, and a `Toast` keeps 120px for its message, then sends its buttons below. As wide as it wished, a long value left one letter per line to the name.

**A long `Figure` is smaller on a phone**, from the width of the window and the number of its characters. A number is never cut, so it went out of its box. Ruled out: the width of the box, with a size container, which has no width of its own: in a row of boxes, the number would be gone.

**A day of a `Horizon` ends with its drawing, and `Stats` is `overflow: clip`.** A `Box` hides what goes past it, and to show whole what has the focus there, the browser moves all that the box holds and leaves it so: by 11px on a tablet, with the title cut. Ruled out: `clip` for every `Box`, which nothing could move. It changes how a box shrinks in a column and holds what floats, and it could not be tried in Safari here.

**The bars around a `wide` Page take its width**, 1800px at most, as they take the one of any page.

**The text of a `Callout` is a `Prose`, like the one of a `Step`**: a few paragraphs, then a list or a code, had no look there. Ruled out: a second set of rules for the same tags, which would soon look different; `@scope`, which would say all of it more simply, but asks for Firefox 146 and Safari 26.4, where the rest of the styles asks for Firefox 121 and Safari 17.5.

**The list of a `Combobox` opens one frame after the reader comes in, once its field is in sight.** With Tab, the browser scrolls to a field that is out of the window, and React Aria closes a list as soon as the page scrolls. So the field comes in sight at once, even where the app asks for smooth scrolls. Ruled out: waiting until the field stops, which a smooth scroll makes too long; opening the list again once it has closed, which would also undo Escape; an observer on each field.

**A `Combobox` forgives what the search forgives**: capitals and accents, as before, and now the apostrophe of a printer and two letters tied together. React Aria's own filter does not know these two.

**"Copied" is about the text that was copied.** In a `CodeBlock` with a choice, like the tool of a command, it went on for a command that nobody had copied.

**In the theme editor, the "Undo" of a message brings back the theme that this message replaced**, whatever was changed since, and is not there when nothing was replaced. The one of the bar still goes back one step. Ruled out: one step back for both, which undid something else once the reader had gone on.

**The accent is also measured as a mark**, 3:1, on the page, on a window and on the empty part of a bar: it draws the ticks of a `Dial` next to the empty ones, the line of a quote and the one of the current part in a `TableOfContents`. Every accent and every theme to import passes. The lowest is the blue one, 3.68 on the empty part of a bar, in the light theme.

## 2026-12-26: CommandPalette

The last line of [the order](#2026-12-26-the-components-for-a-site-of-docs-and-their-order). This site uses it, in its bar. It is in the main entry, not in `docs`: an app with many screens needs it as much as a site to read.

**It comes with its button and its key.** Everywhere else, `shortcut` only shows a key and the app listens for it. Here the app would have to know about the Mac, a key held down, an editor that uses the same one, an open `Dialog`: each would forget one. `open` and `onOpenChange` are there to open it from another place too. Ruled out: a palette without a button, which nobody finds, and nobody opens on a phone.

**Ctrl K, or Cmd K on a Mac, and no prop to change it.** Many sites and apps already answer to it, and one key for every app is the point. Ruled out: `/`, a key pressed alone, which the guidelines only allow with a setting to turn it off. It stays the one of a search in the page.

**React Aria drives the list from the field**, as in `Combobox`: the focus stays where the reader types. Two things are ours. Its first row is chosen at each letter, even one that changes nothing, and Enter chooses it too after a text that was pasted or erased: React Aria chooses none there, and Enter did nothing.

**A list of choices, not a menu.** Most items are pages, and a list is what screen readers expect under a field.

**The search is ours, one short file**: every word has to be somewhere, in any order, without accents or capitals. The start of the name counts most, then a word of it, a piece of it, the `keywords`, then what is around. Ruled out: a library that forgives mistakes, one more dependency for answers that nobody can explain; the filter of React Aria, which keeps the order of the list, when the best answer has to be the first.

**The items are one flat list, with the `group` of each.** Groups inside groups would have to be taken apart to be searched. The group of the best answer comes first.

**`searchOnly` keeps the parts of a page out of the list until something is typed.** It opens on a short list of pages, not on hundreds of titles. The list stops at 50 and says how many are left: past that, one more letter goes faster than reading.

**`onSearch` when the app searches by itself**, on a server or in an index too large to load: `items` is then its answer, in its order. How long to wait between two letters is for the app, which knows what a search costs.

**It opens at a fixed place, near the top.** The list changes at each letter, and the field stays there. A click outside closes it, unlike a `Dialog`: nothing is lost.

## 2026-12-26: SideNav on a phone, ThemeSwitch and Footer

The details of line 8 of [the order](#2026-12-26-the-components-for-a-site-of-docs-and-their-order). This site uses the three. They are in the main entry, not in `docs`: an app has settings, a theme and sometimes a public site, with no page to read.

**`SideNav` and `TableOfContents` fold the same way**, with the same code: a list in a column, a box to open in a wider place. The width that parts them is now 280px for both, where it was 260 for `TableOfContents`: a menu with its values needs more, and the narrowest page of a phone leaves 296. Ruled out: a prop, for the reason already given for `TableOfContents`; the `Select` that this site and starmap put in its place, which is a second list to keep right, loses the groups and the values, and is not made of links.

**The box shows the current page, with the sign of a menu.** `TableOfContents` shows its own name instead: a page can have both, and they have to be told apart.

**The list opens in the page, and scrolls past 60% of the window**, on the current page. Ruled out: a `Drawer`, one more thing to open and close, and a screen of its own for eight pages; a list as long as it is, where the button to close it is soon out of sight.

**A container that asks for the width of its content gets 200px.** What folds is a size container, which has no width of its own: a `SideNav` in an `auto` column would have been gone.

**The page itself holds the theme**, in the `data-theme` of `<html>`, and `ThemeSwitch` only reads it there. Whoever changes it, another switch, another tab or the app, every one of them follows. Ruled out: a provider, which would hold it a second time.

**`ThemeSwitch` has two choices, Dark and Light.** Until the reader chooses, the page follows the computer, or what the app wrote. Ruled out: a third one, "System", a word that few readers know, for what already happens.

**The choice is kept under `ih-theme`, the same name for every app.** The sites of Industrieh share a domain, so a choice made on one holds on the others. Ruled out: a prop for the name. An app that keeps it elsewhere gives `value` and `onChange`, and does the rest.

**The script that puts the theme on before the page shows is to copy**, five lines in `<head>`. Without it `ThemeSwitch` does it as it appears, a moment too late. Ruled out: a component that writes the script, which only helps an app drawn on a server.

**`Footer` has a text and one row of links.** Ruled out: columns of links with their titles, for sites of a few pages. It has no `<nav>`: a footer is already a place that screen readers know. It goes to the bottom of the window under a short page when the app is a column as tall as the window: a `Page` takes the whole width there.

## 2026-12-26: Steps, Preview and Pager

The details of line 7 of [the order](#2026-12-26-the-components-for-a-site-of-docs-and-their-order). This site uses the three: `Steps` to get started, `Preview` for every example, `Pager` at the end of each component.

**`Steps` holds `Step` elements, not a list of items.** What a step holds is long, and is often written in Markdown, which MDX puts between two tags. The numbers come from the style: one more step in the middle moves the others along. Ruled out: an `items` prop, as in `Accordion`, where a text in Markdown cannot go.

**What a `Step` holds is a `Prose`**, with the same class: one look for a text, wherever it is. Its title keeps its size at every `level`, since the number already says its place.

**`Preview` shows what runs first, then its code, in one frame.** starmap had the code above, this site had tabs. The result is what a reader looks for, and a short code under it says how. `tabs` is for a long code, which would push the rest of the page away: the app says so, since only the app knows what is around. Ruled out: folding a code by itself past a number of lines, where two examples of the same page would not look alike.

**`Preview` takes the code as a text.** Ruled out: reading it from the elements given as `children`, which are no longer the code that was written. The page says how to take it from the file that runs.

**Two previews side by side, before and after, are for the app**: a grid of two. starmap has a component for it, for two pages. A height that never goes past a limit is for the app too, on what it shows.

**`Pager` says "next page" after the title, for screen readers.** The words that are shown come first, for whoever dictates them. Ruled out: a small "Next" above the title, which the guidelines do not want; "Next" alone, which does not say where it leads.

**In a `Prose`, a list with a class of ours is a component too**, numbered or not, and keeps its own look. Before, only `ul` and `table` were left alone.

## 2026-12-26: Prose, TableOfContents and PropsTable, a whole page of docs

The details of lines 4 to 6 of [the order](#2026-12-26-the-components-for-a-site-of-docs-and-their-order). This site now shows its props with `PropsTable` and its words of code with `Code`.

**Six sizes of text, not five.** `article-title`, 40px, comes with `Prose`, as approved. It is for the title of a page to read, never for a screen. This replaces "five sizes are enough".

**`Prose` gives a look to the bare tags it holds, and to nothing else.** What Markdown gives goes in as it is, and a component in the text keeps its own look, a list in a `Box` for example. Its rules weigh nothing, so a class of the app wins, but for the title: a `Page` around it already gives one to its `<h1>`. Ruled out: a component for each tag, `P`, `List`, `Quote`, which Markdown does not write; rules that go down into everything, which every component would then have to undo.

**`Heading` and `Code` are for what a bare tag cannot do.** `Heading` is the link to its own place, and asks for its `id`: made from the words, it would change with them, and break the links that others kept. `Code` keeps a short word in one piece. Both look like the bare tag.

**The app gives its parts to `TableOfContents`.** Ruled out: reading the titles in the page once it is drawn. They would be missing from the page that a server sends, and what writes the Markdown already has the list.

**A table of contents is a list in a column, and a box to open above the text.** Its own width decides, 260px, not the one of the window: the same component is right in a phone, in a panel and beside a text. Ruled out: a prop to say it, which the app would have to change with the window.

**`Prose` puts what is beside it above the text without a query**, by going to the next line. Ruled out: a container query on `Prose`. Something fixed to the window that opens from the text, a `Drawer` for example, would be fixed to the text instead.

**The part being read is the last one whose title went past a line near the top.** At the end of the page the line goes down, or the last parts would never get their turn. A part that is chosen stays the current one until the reader scrolls, and its title gets the focus: Tab goes on from there. Ruled out: `IntersectionObserver`, which says what comes in and goes out, not which part is read when a long one fills the window.

**`hrefOf` for a router that keeps its addresses after the `#`**, like the one of this site: `#part` would leave the page. It is on `Prose`, once, for its titles and for what is beside it.

**`PropsTable` is a table by its roles, not by its tags.** Stacked on a phone, a `<table>` is no longer one for screen readers. It has one free word next to a name, `tag`, for `deprecated` or `derived`, and no column that can be added: something else to compare is a table. Without a default in any row, it has no column for them.

**The size of a word of code is a share of its line, 0.9em**, the only size written that way: it is in a title as well as in a detail. The test on the sizes of text leaves it out.

## 2026-12-26: the site wears the themes to import

The user asked to switch the whole site from one theme to another, next to the accent and to dark or light.

**All of them are in the style sheet of the site**, and `data-look` on `<html>` says which one is on. `index.html` sets it before the first paint. Ruled out: a `<style>` written by React, as for the accent, which comes after the first paint. This is for the site only: an app imports one theme.

**A theme keeps its own accent.** The accents are made for the default theme. Measured on the others, most of them go too low: violet on Glass is 2.5 where 3 is needed, blue on the light side of Blade Runner 1.6. The choice says "Own accent" and cannot be opened, and the accent comes back with the default theme. Ruled out: only the few pairs that pass, a list that changes with each theme.

**The editor can wear them too.** What was ruled out is the site wearing the theme being made, which has no way back once it cannot be read. The ones to import pass the contrasts, and the preview stays apart.

**A panel on a phone, not a menu.** A menu lists actions: it cannot show what is chosen.

**"Theme" is Default, Glass or Blade Runner; the other choice is "Dark or light".** In the code of the site, `look` and `theme`: `data-theme` already meant dark or light in every app.

## 2026-12-26: Link, CodeBlock and Callout, the first of the components for docs

The details of the [first three lines of the order](#2026-12-26-the-components-for-a-site-of-docs-and-their-order). This site now uses them for its own pages, and its own `Code` is gone.

**`Link` has no look of its own.** It has the color of the words around it, and the line that every link of a paragraph has. Its `href` is required: without one, it is a button. Ruled out: an `external` prop that opens a tab and draws the icon. `target` and an `Icon` do it, and the app chooses the words that say it.

**`CodeBlock` finds the language in the name of the file.** `language` says it when there is no such name. A language it does not know stays plain, where the reader of TypeScript would put colors at random. Ruled out: more languages by default, since each one weighs on every page of docs.

**A command is read by us, not by `sugar-high`**: only the program has a color, as the guidelines ask, a comment is gray, and what follows a `\` is the same command. It goes to the next line between two words, where any other code scrolls.

**When the browser refuses the clipboard, nothing is said.** Outside HTTPS there is none. The button does not say "Copied", and the text can be selected. Ruled out: `document.execCommand`, which is on its way out; an error, for something that the reader can do by hand.

**The keyboard stops on a code only when it scrolls.** Otherwise a page of docs has as many stops as it has blocks, with nothing to do there.

**`Callout` has three tones, and none is green.** `info` for a note or a tip, `warn` for a trap, `danger` for what breaks. Green says that something is done. It has no button and no way to close it: what can be closed is a `Notice`. Ruled out: a `Notice` with a prop that keeps it quiet, because the two do not go in the same place and one per screen is the rule of `Notice`.

**An `Icon` is a word of its line in a paragraph or in a link, and a block everywhere else.** Seen while writing the page of `Link`: it went to a line of its own. Ruled out: changing it everywhere, since about twenty places in the components count on the block.

**The icon `github` is drawn on our grid, with our stroke**, like the others. It is not the official logo: it goes next to the word, on a link to a repository.

## 2026-12-26: the theme is called Blade Runner

The user settled the name left open when the theme came in: "Blade Runner", without the year, next to "Glass". The file is `themes/blade-runner.css`. It replaces `blade-runner-2042` in the entries below. Done before any release held it, so no app has to change its import. After a release, a name stays.

## 2026-12-26: the components for a site of docs, and their order

starmap wrote most of them for its own docs, and this site has some of them too. The user approved the order and the three choices below. Nothing is written yet.

**The order goes from what the others need to what nobody has yet:**

1. `Link`, and the icons `play`, `github`, `link`, `menu`, `book` and `arrow-left`;
2. `CodeBlock`, the most used in starmap;
3. `Callout`, silent: starmap made it from `Notice`, which speaks to screen readers each time;
4. `Prose`;
5. `TableOfContents`, which reads the anchors of `Prose`;
6. `PropsTable`;
7. `Steps`, `Pager`, and `Preview`, which shows a `CodeBlock`;
8. `SideNav` on a phone, `Footer`, `ThemeSwitch`;
9. `CommandPalette`.

One pull request for 1 to 3, one for 4 to 6, then one for each line.

**An entry of their own, `@industrieh/ui-react/docs`**, like `desktop`: an app that has no docs does not load them. `Link` and the icons are for every app, and stay in the main one. Ruled out: everything in the main entry.

**`sugar-high` colors the code**, as a dependency: it is light, and has none itself. Ruled out: letting each app bring its own colors, which is how two copies came to differ.

**A sixth size of text, 40px, for the title of a page to read.** It will replace "five sizes are enough" in the guidelines when `Prose` comes. An app keeps its `page-title` of 24.

## 2026-12-26: a list scrolls by itself, and what opens keeps the theme of its place

From what starmap met with `0.1.0-beta.3`.

**The list scrolls, not the frame around it.** React Aria brings the current choice in sight by scrolling the list it knows, the one with the rows. When the frame scrolled instead, it scrolled the page, and a list closes when the page scrolls. The frame now only cuts, and Page Up and Page Down go by what is seen. Ruled out: keeping a list open while the page scrolls. The reader who scrolls has left it, and it would float away from its field.

**The text of a `Combobox` is selected when the reader opens its list**, by coming to the field or with its button: what is typed takes its place, and a second click puts the cursor in it. Ruled out: selecting it each time the field gets the focus, which would also happen when a `Dialog` gives it back.

**What opens has the theme of the place it opens from.** It is drawn at the end of the page, away from its button, and took the theme of the page. It now reads `data-theme` around its button, in the page itself. Ruled out: a context of React, which only knows our own components, when an app can put `data-theme` on any part of its page; drawing it inside the box, which would cut it at the edges.

**In `Stats`, a word that does not fit next to its icon goes below it.** One pixel was missing, and the word was cut in two. The names and the numbers stay on the same lines from one cell to the next. Ruled out: `hyphens: auto`, since Chrome does not cut an English word that starts with a capital; a row of its own for each cell, where the names and the numbers no longer line up; wider cells, which hold fewer of them on a phone.

**The page says dark or light before its styles are there**, with `color-scheme` in `index.html`. A color there would be one more copy of a token.

## 2026-12-26: Glass, a second theme to import

The user asked for a very clean glass, saw three proposals, and chose the panels of the first one on a light like the one of the third. `themes/glass.css`, shipped as [Blade Runner 2042](#2026-12-26-blade-runner-2042-the-first-theme-next-to-the-default-one) is.

**Nothing sharp behind a panel.** A box lets the page through and does not blur it, since a blur there breaks a `Drawer` opened from a box. So any line of the background crosses the text. The background is only made of lights that go out slowly. The user turned down the two proposals that had one: the ray of a prism, "much too visible", and a line of horizon, which got in the way of reading.

**What makes the glass is the edge, not the background**: a bright line at the top of each box, a thin rim inside, a shadow far below. No color of its own: the main button is black in light and white in dark, and the states keep theirs.

**Turned down by the user**: the ray of light split by a prism, the horizon with a line. Not kept: panels of cobalt blue, and smoked panels darker than the page.

## 2026-12-26: Blade Runner 2042, the first theme next to the default one

The user tried several themes, chose this one, and asked to make it official. It replaces "only the default theme is shipped" and "no theme to pick" in the editor, both of the same day.

**In `@industrieh/ui-styles`, as one file to import**, `themes/blade-runner-2042.css`. An app that does not import it gets nothing of it, and the default theme does not move. The file is the source, copied as it is: it is what an app would write. Ruled out: a prop or a class to switch theme, for what one line of CSS does; a package for each theme, one more to publish.

**A theme we ship passes the contrasts of the default one**, and the tests measure it. The one that the user pasted did not: a gray text laid on the page was under 4.5 on 23% of it in light, and on 10% in dark, around the title. Corrected by as little as it takes: the light of the city behind the title is weaker, the ash is lighter, and thirteen values, of texts and of marks, moved a little.

**A small drawing is not a background.** The measure took each lit window of 5px for the whole page, and said that nothing could be read. What is 64px or less from its center, and a wedge of 6 degrees or less, no longer count: a text crosses them. It replaces "never wrong the other way", said of the editor: a text can now be hard to read on a few of its letters. Measured on the pixels of a real page, it is 0.4% of its surface at most on a computer, 1.4% on a phone. Ruled out: a page without a drawing, which is what this theme is about.

**A theme can color the eye of the logo.** The guidelines said that it stays red. This theme has it yellow in light and cyan in dark, as the user chose it: `logo-eye` was already in the closed list.

**"Start from" in Quick** lists the themes to import. Changed, the theme becomes "Yours".

**Turned down by the user**, on the way: a sun over the desert, and a city in orange dust, as light backgrounds. Tried and not kept: a hall of lamps, a spaceship, GitHub.

**Left open:** the name is close to the one of a film, and npm is public. To be looked at before the next release: a file that was published cannot change its name without breaking the apps that import it.

## 2026-12-26: npm trusts the release workflow, without a token

**Trusted publishing, as in starmap**, where the user set it up and released with it. GitHub signs an identity for the run, npm exchanges it for the right to publish. It replaces "The npm token lives in the `npm` environment", below. A token has to be scoped, renewed and kept, and one with a wrong scope stopped a release of starmap halfway.

**Bun packs, npm uploads.** `bun publish` still wants a token in 1.4.5, and npm does not rewrite `workspace:`. The tarball that was checked is the one that is sent.

**The next package waits until npm serves the one before.** npm accepts a package a minute or two before it can be installed: `ui-react` could come out before the `ui-styles` it asks for, and the site before both.

**The npm answer is read more strictly than in starmap.** Before anything is sent, a npm that does not answer stops the release, as decided on 2026-12-24. Once a package is sent, a failed look only means "not yet".

**Each package gets its link with npm right before a release that publishes it.** npm drops a link that has not served within 2 days, and a release does not always hold both packages.

## 2026-12-26: the theme editor is as wide as the other pages

The user saw the menu move to the left on this page, and turned it down: the menu of the site stays at the same place on every page. The preview loses some width on a large screen, and keeps the two columns of its app. Ruled out: a `wide` page under a bar that stays in the middle, where the title no longer starts under the logo.

## 2026-12-26: the theme editor

**On the site, without a server.** A theme is a short text: the link holds it whole, compressed, after the `#`, which a browser never sends. Nothing to host, nothing to moderate. Ruled out: a gallery of themes sent by visitors, which needs both.

**A link is not trusted.** Only the variables of the list are read, a value that could load an image or leave its rule is dropped, and what unfolds into a long text is refused. Opening a link replaces the draft, and a toast brings it back.

**The preview is a page of its own**, in a frame. The rules for phones apply at 390px, a dialog stays in it, and the editor keeps the look of the site: a theme that cannot be read never takes away the buttons that repair it. Ruled out: the whole site wearing the theme, which has no way back once the text is the color of the page.

**Each quick setting keeps the contrasts.** A tint keeps the luminance of each gray, a main color is made darker or lighter until it is seen. Any choice there gives a theme that can be read. By hand, everything is allowed, and Checks says what is too low: an editor that refuses a value in the middle of a change cannot be used.

**The same list of pairs for the tests and for the editor**, `contrast.json`. A theme is asked what the default one is asked, no more and no less. What is transparent is measured on the darkest and on the lightest of what is behind it: stricter than what the eye sees on most pages, but never wrong the other way.

**The file only holds what changes.** What is left out follows the default theme, also in the next versions. The whole file, with what each variable is for, is still in Foundations.

**No theme to pick in it**, as decided for the package: the editor starts from the default one.

## 2026-12-26: a theme is one file of Tailwind 4

The user wants radical themes, "glass" for example, that anyone can write and share. First the ground: a theme is a file that one pastes and loads, its list of variables is closed, and it follows Tailwind 4 strictly.

**One file, one `@theme`.** `theme.css` holds the names of Tailwind, `--color-block`, `--radius-block`, `--shadow-above`, and nothing else. Who knows Tailwind 4 knows how to read it, and each name is also a class. `tailwind.css` gives the defaults in `@theme default`, that any other `@theme` replaces, whatever the order of the imports. Ruled out: names of our own, to learn; a JSON file or a prop of `UiProvider`, one more step and one more format; a block for each theme, dark then light, which says each name twice and lets one of the two be forgotten.

**`light-dark(light, dark)` for the two themes.** One line, one role. It follows `color-scheme`, which `data-theme` sets. Without a bundler, it asks for Chrome 123, Safari 17.5 or Firefox 120; Vite translates it for the older ones. This translation is worked out where the variable is written: so the colors are declared again on every `[data-theme]`, or a `Box screen` in the light theme would keep the light colors.

**The list is closed, the components are not reachable.** A theme changes what a role looks like, never one component: a look that is missing is a token to add here, for everyone. This is what keeps a theme working when a component changes. Not in the list: the spaces, the heights of controls, the sizes of text, the motion and the focus ring. They hold the rules on touch and on accessibility, and a theme that moved them would break pages that were drawn without it. Ruled out: letting a theme carry CSS rules, which would tie it to the inside of each component.

**The components still read `--ih-…`.** `tailwind.css` makes the bridge, `--ih-block` takes `--color-block`. Without it, an app without Tailwind would have no colors, and the `--color-accent` of another library would change ours. The class reads the bridge back, so `bg-action` follows an accent. Ruled out: components that read `--color-…` themselves.

**Theme, then accent, then reader.** An accent is a choice of the app, four colors, and goes over its theme. More contrast and the high contrast themes of Windows are a choice of the reader, and go over everything.

**A blur only behind what opens above the page**, menus, drawers, toasts, tooltips. Tried on a prototype and ruled out for boxes: over a smooth gradient, it cannot be seen, and it keeps a `Drawer` opened from a box inside that box, 116px high instead of 900. Ruled out for a `Dialog` too: it would cut the list of a `Select` in it.

**Only the default theme is shipped**, for now: the user wants the ground first, then an editor on the site. A theme like "glass" is decided on its own, in its own pull request.

**Left open:** nobody checks the contrast of a theme written elsewhere, and a name with a typing error is ignored without a word, as Tailwind does. A check belongs with the creator of themes planned for the site.

## 2026-12-26: LF everywhere, on Windows too

**`.gitattributes` asks for LF on disk for every text file** (`* text=auto eol=lf`), and marks the PNGs, the fonts and the `.ico` as binary. Git for Windows checks files out with CRLF by default (`core.autocrlf=true`): `oxfmt --check` then refused 344 files that did not change, a test of the site failed on the `\r`, the SVGs of `brand/` looked changed to the design system, and its fingerprint never matched the one recorded, so the hook asked for a sync at every stop. Git already held every file with LF: nothing in the repository changes, only how a Windows checkout writes it. Ruled out: asking each one to set `core.autocrlf=false`, which is forgotten on the next machine; making the format, the test and the fingerprint ignore `\r`, three places to keep in step instead of one.

**The scripts of the design system write paths with forward slashes** where they leave Node: in a source given to `Bun.build`, where the `\u` of `C:\Users` is an escape, and in the fingerprint, where `\` gives another hash than on Linux and macOS.

## 2026-12-25: what leaves gives the focus back

**The focus goes back the way it came** (`lib/focus.ts`). What opens above the page, or comes and goes in it, notes what had the focus before it, and what had it before that: they can leave together, like the row of a menu and its list, or the button of a `Drawer` and the drawer. The first one that is still there takes it. When the answer to a question, or a choice in a menu, removes the button that it came from, the `Drawer` or the `Dialog` that it was in, still open, comes before the page behind, which would take the reader out of it. An item that left its list says what stands in for it, even later, once a `Dialog` was answered: the next tab, or the same card in its new column, where it is another element. Ruled out: the browser alone. It gives the focus back when a `<dialog>` closes, but to the element that had it, and that one is often gone.

**Two helpers, for two ways to leave.** `useReturnFocus` is for what leaves as a whole, a `Toast` or a `SaveBar`: the focus goes back to where it was before. `useKeptFocus` is for an item whose list stays, a tab or a card: the next one takes it, or the same one in its new place. A button that can leave while its message stays, in a `Notice`, a `Toast` or a `Launch`, has the first helper to itself. Ruled out: a single one that watches whatever leaves in a component. It would take the focus from a list that is closing.

**It is given more than once.** While a list is open, React Aria makes the rest of the page `inert`, and takes that off after everything else. Until then, a browser gives the focus to nothing there: what left because of a choice in its menu could not give it back. So the focus is given at once, for what looks at it then, and once more when the list is gone. Ruled out: a timer, or the next frame. The reader may have gone elsewhere, and each test of an app would have to wait.

**The app does not hear it come back.** The reader did not go there. A field that opens a `Dialog` when it gets the focus would open it again each time it closes, the list of a `Combobox` would cover the page right after a choice, and the text of a `Tooltip` too. Only what has to know is told: the `Drawer` or the `Board` around, and the fields of React Aria. A `DateField` that did not hear it did not show which part had the focus, and kept a 31 February. Ruled out: sending the event of the browser again, which every `onFocus` of the app hears; giving the app a way to ask where the focus comes from, which each app would have to think of.

**The page stays where it is.** The reader may have scrolled it since, or be reading when a tab closes by itself. The page, and the board, only follow a card that they have just moved. Ruled out: letting the browser scroll to whatever takes the focus.

**An item is forgotten once it is out of the page, not once it has lost the focus.** It can lose it and stay: React takes an element out and puts it back when a list changes order, and a button that is off while the app saves has it no more. Forgotten too early, the item could no longer give it to anything when it left for good.

**In a window that the reader has left, the focus is told by hand.** The browser moves it there, and says nothing before they are back: of two tabs that closed meanwhile, the second one lost it. Ruled out: waiting for the reader. What closed meanwhile no longer knows where the focus was.

**A `Dialog` that opens is above everything, open lists too.** React Aria makes what is around an open list `inert`, and hides it from screen readers. This can be a dialog that is about to open: it takes both off itself. Ruled out: the mark that React Aria has for what is above the page, `data-react-aria-top-layer`. A click elsewhere in the dialog would no longer close a list that was opened from it. What the components say to screen readers has its other mark, `data-live-announcer`, as what React Aria says.

**Each page is asked what has the focus in it**, not `document`: an app can draw in a frame, or in a shadow root, as a widget does.

**The tests refuse what a browser refuses.** jsdom gives the focus to what is `inert`, closed or hidden, and a test passed while a browser lost it. `tests/setup.ts` now refuses it too. It is still not a browser: whether to have one in the CI remains to be decided.

**A `Tooltip` is around a `Focusable`**, as React Aria shows it for an element of ours. Ruled out: its `Pressable`, there since the first version. It takes Enter and Space for itself, and the `onClick` of the button was never called.

**What the app removes from its own content is up to the app**: a row of a `List`, a card that leaves the board, a button in a `Drawer`, one that a text replaces in a `Notice`. The next row, the title, the button that adds: only the app knows which one makes sense. A button that works stays, with `busy`, and keeps the focus. Ruled out: giving the focus to what holds the content each time, which starts reading it again from the top, when the next Tab goes on from the right place by itself. The browser only forgets that place when the focus was above the page, in a question or in a menu: then, the `Drawer` or the `Dialog` takes it. In the page itself nothing can, and the app gives it to the next row. Chromium also goes on from what was scrolled to since, like a choice of a `Combobox`: the field tells it again as it leaves.

**An `error` never stops a form.** The app has seen the mistake, and decides. `Combobox` and `DateField` told the browser that they were not valid, `Field` did not. `min` and `max` are checked by the `DateField` itself: as long as the app gives no `error`, the browser refuses the form, and the field now says why. Ruled out: the sentence of the browser, in its own language, on a field that is hidden; letting any day through, since the calendar does not offer it.

**`partial` is held by the app, as `checked` is.** The browser clears this state at each click, whatever the app says.

**`onChange` tells a change.** The value that is already there is not one, unless another one was just asked for: an app can take its time, in a transition or on its server, and the last click wins. `onSelect`, on `SideNav`, `WindowBar` or `Horizon`, tells a click: a second one on the current page can go back to its top.

**A number is written in the language of the app, a text as it is.** It holds wherever a component writes a count. The `value` of a page of `SideNav` stays as it is given: a port or a year is a number too. Ruled out: a prop for the format, when `String(year)` does it.

**Six decimals at most, everywhere.** That is what the settings already count with. Ruled out: the three of the browser, which show the same number twice in a row for a small step, and an error rate of 0.0004 as 0; all of them, which show the noise of a sum, 0.30000000000000004.

**A choice that is too long takes two lines in its list.** The field that shows it still cuts it: there, one line is the point.

**The `dark:` of Tailwind follows the same rule as the colors**: the theme that was chosen or, without `data-theme`, the one of the computer. It costs `not-dark:`, which Tailwind cannot make from a rule in two parts. The tokens are still the first choice: `dark:` is for what has none, like a picture.

## 2026-12-25: no class without a use, and Node 26

**A class that no component writes is not published.** Fourteen of them laid out the pages of an app, a toolbar, two columns, a settings page. Nothing here used, showed or tested them, and a beta is the time to remove them. An app lays out its pages with Tailwind or its own styles. Ruled out: documenting them, which is one more thing to keep right for nobody known; an example for each, for the same reason. `ih-table` and `ih-number` stay: they have no component, but they have an example. So do the values of a prop, like `ih-btn--danger`, whose name is put together in the code.

**The packages are tried on Node 26 too**, the long-term version since October 2026. Node 20 stays the oldest one promised: whether to keep it is decided when leaving the beta.

## 2026-12-24: code that is easy to read, and hard to break

The user asked for the whole code to be gone through: as correct as it can be, easy to understand, well documented, and without errors or problems to come. The design does not move: [the log](LOGS.md) says how that was checked.

### How it is written

**One file per component, for the style too.** `components.css` had become one long file of dense lines. The style of a component is now in `packages/ui-styles/src/components/`, under the name it has in `ui-react`, and `components.css` is the list of these files. The order of the list matters, since the last of two rules of the same weight wins: the colors of a state come after `Tag` and `Notice`, and what a finger, a phone, less motion or more contrast changes comes last of all, in four files of their own. Ruled out:

- these changes next to each component: one of them loaded too early would be lost without a word;
- the alphabetical order, for the same reason;
- CSS nesting, which would be published as it is, and would ask more of the browsers of an app;
- a tool to put the files together, for what holds in a few lines.

**The style of a component stops at what it writes itself.** An app puts a list in an `Accordion`, a `<strong>` in an `EmptyState`, a `Dialog` in an `AppBar`: each keeps its own look there. A rule on a bare tag goes through a child, `.ih-setting > p`. What is wanted further, like the `<strong>` of a `Notice`, is in a short list, and `styles.test.tsx` refuses the rest: it puts every tag in every component that takes content. Ruled out: a class on each of our own tags, as many names to keep for the apps without React.

**The shadow is not a token.** `--ih-shadow` is in `base.css`, for what opens above the page. There is only one, and nobody has to choose it. The HeroUI themes write it a second time: a test keeps the two the same.

**What a component works out is apart from what it draws**, when it is more than a line: numbers and steps (`lib/number.ts`), angles (`lib/geometry.ts`), the plan of a `Tree` (`tree-layout.ts`). They are tested without a page around them.

**`null` and `false` are nothing, `0` is something.** The types refuse `null` in most places, but the data of a server often has some, and `n > 0 && n` gives `false`. An element around a content that can be left out goes through `hasContent`, the look of an item through `lookOf`. Before that, a `Box` could show an empty counter, and a `0` could lose its style. Ruled out: a default value in the parameters, which only answers `undefined`; checking what an app gives, and complaining in the console.

**The table of props refuses what it cannot read.** It is read in the types, and a type written in a way the reader did not know was left out of the page, or shown wrong, without a word. It now stops the build, and names the prop.

**`bun run dev` builds the styles again** when one of them changes, then loads the page again: the site reads what `ui-styles` publishes, so that it shows what an app gets. Ruled out: replacing the styles without loading the page, which needs a second way to put them together.

**A page of the site that lacks something does not compile.** `catalog.ts` is plain data, without the examples, so that the scripts and the tests can read it. The ids of its pages are a type: a page without its text or its drawing, or a link to a page that does not exist, shows in the editor. It replaces the tests that looked for the same thing.

**TypeScript and the linter ask for more.** Above all `noUncheckedIndexedAccess`: the first item of a list may not be there, and some of the bugs found that day were just that. The rules of the linter are in `.oxlintrc.json`, each group with its reason. Ruled out: `exactOptionalPropertyTypes`, which asks to write `undefined` again on every optional prop that is handed on, and showed no bug; the rule that wants braces around every condition, which is not how this code is written.

**The tests of the components run twice**, as an app runs online, then in the strict mode of React, as most apps run while they are written: every effect is then played twice, and what it forgets to undo shows. Tried by taking the clean-ups away one by one: without the second run, the one of `Toast` was not missed. Ruled out: the strict mode alone, which is not what the reader of an app gets.

**What the tests do not see is looked for by hand.** A tool, Stryker, puts small errors in the code, one at a time, and lists the ones that no test noticed. It is worth doing again after a change as large as this one, on a copy: it takes half an hour, and someone to read the list, since most of what is left changes nothing. Ruled out: a command of the repository, one more dependency to keep up with Vitest; a score to reach in the CI, which asks for tests that say nothing.

**`scripts/publish.ts` keeps the shape of the one of starmap**, even where it could be shorter: two scripts that look the same are corrected together. One thing changed here, to be done there too: when npm does not answer, the version is no longer taken for one that is not online yet.

### What the components do

**What has no address is a button.** An item of `AppBar` without `href` was a link to `#`: a screen reader said "link", and the click changed the address. `SideNav` already did it. The other way round, the types refuse `busy` on a `Button` with an `href`: nothing would stop the link.

**Every link goes through the router of the app**, once `UiProvider` has its `navigate`. Only the ones of a `Menu` did: with a client router, a page of an `AppBar` loaded the whole app again. The browser keeps a new tab, another site, a download and a place in the same page. Inside, a link is a `Link`, never a bare `<a>`: a test checks it. Ruled out: the `Link` of React Aria, 12 kB more for an app that only uses `Button`; an `onSelect` that stops the link, for each app to write, on each component.

**A callback gives a value, or nothing, never the event.** `onClose`, `onAdd` or `onSave` got the click of their button, although their type says nothing is given. An app can give a function that takes something else, `close(then?: () => void)`: TypeScript lets it, and it broke with the button, not with Escape. `Button`, `Field` and `Checkbox` still give the event, like the tag they draw.

**A key pressed with Ctrl, Alt or Command is not ours.** Alt and the left arrow go back to the page before. `Tabs` and `Board` used to take them.

**A card of a `Board` has moved once the app has moved it.** It is said then, and no longer when it is asked: a server can take a moment, or refuse. Each move that was asked is followed on its own, so two in a row are both said. The focus goes with its card whoever moves it, since in its new column the card is another element, and it is never taken from somewhere else. Ruled out: a promise returned by `onMove`, which every app would have to write; a delay, always too short for someone.

**A `Toast` waits for whoever is in another window, from the start.** It often says that a long task is over, when its reader went elsewhere meanwhile: it was gone before they came back. Its time starts over when its words change, and no longer when the app only draws them again. At the end of that time, it looks at the page to know whether someone is on it. Ruled out: counting who comes and who leaves. React says nothing when the button under the pointer leaves the page, and the toast then stayed for good.

**One Escape closes one thing, the one on top.** A `Dialog` opened from a `Drawer` closes alone, and so does a list open in it.

**What opens from a `Dialog` opens in it.** An open `<dialog>` blocks everything outside of it: the list of a `Select`, a calendar, a `Menu` or a `Tooltip` opened at the end of the page, behind the dialog, and answered nothing. Each `Dialog` now ends with an empty element where they go. React Aria has a prop for it, `UNSTABLE_portalContainer`: its name says that it can change, so it is written in two files only, `popover.tsx` and `tooltip.tsx`, and a test fails the day it does. Ruled out: `UNSAFE_PortalProvider`, in a package of its own to keep at the same version as `react-aria-components`; a `Dialog` made of a `<div>`, which has to block the page by itself.

**The content of a tab is its own.** Two tabs with a field in the same place shared it, and what was typed in one showed in the other. Ruled out: keeping every content in the page, which would run what nobody looks at.

**What a component holds stays in its range, what the app holds is shown as it is.** A `Stepper` that nobody touched starts at `min` when its `defaultValue` is below, and follows a range that comes later. A `value` of the app out of its range is written as it is, and only its drawing stops at the end. Ruled out: correcting it without a word, which would show something else than what the app will save.

**The first choice of a list that arrives late stays on**, in `Tabs` and `Segmented`, whatever is added before it later. The reader is on it: it does not move under them.

**A `Dial` turned too far stays at its end.** Below its two ends, the value jumped from the highest to the lowest. It now keeps the closest end, until the hand is over the ticks again.

**A node of a `Tree` is attached to a parent on its left, or to nothing.** With a parent that is missing, in its own column or further right, it starts a tree of its own. Two nodes that were each other's parent used to disappear.

**`UiProvider` always has a language**, the one of the browser until the app gives its own. When it went from none to one, React started the whole app again, and what it held was lost.

**A row that leads somewhere is one link as large as the row, and the rest of what can be pressed is above it.** That link is the one of the name (`ih-row__name`), given with `href` or by the app, with a client router. Any link of the title used to cover the row: one in the `tags` took every press, and a check box or a link in the `detail` got none. Ruled out: a click handler on the row, which knows neither the middle click nor the keyboard.

**A long word is cut in two, a number never is.** The style asks for it once, on `.ih-root`, and again only where a word would hold a row open. Ruled out: `overflow-wrap: anywhere` everywhere, which squeezes a short text next to a long one down to a letter per line; an ellipsis everywhere, which hides what the reader came for. It stays where one line is the point: the name of a column of a `Board`, the choice shown by a `Select`.

**What is on the right leaves room for the name.** In the header of a `Box`, it goes below the title when both do not fit on one line. In a row, it takes half of the width at most, then wraps. A long status used to squeeze the name down to nothing. A number in a `Dial` gets smaller when it is too long, since nothing can go below it.

**The words above a drawing slide rather than leave it.** `Horizon`, `Timeline` and `Launch` share one class, `ih-caption`: centered on their ray, and 16px from the edge at least. A line of the color of the box parts them from the rays behind, like the names on a map. Ruled out: measuring the words in JavaScript, which a server cannot do; a blurred halo, tried, which darkened the box around the words.

**Right to left is not handled.** The styles say left and right, and the words exist in English and in French. An app in Arabic or in Hebrew needs both, and the day there is one, they come together. Ruled out: `inline-start` here and there, for pages half turned over that nobody looks at.

## 2026-12-23: a design for everyone

The user asked for the whole design to be gone through: every accessibility criterion met, and the cleanest design possible.

**WCAG 2.2, level AA, is the floor**, for the components and for the site. What can be measured is a test: axe on every example, the contrast of every pair of colors. The rest is a rule in the [guidelines](guidelines.md#accessibility). Ruled out for now: a browser in the CI. The focus, the size of the targets, the zoom and the high contrast themes were checked in one by hand, see the log.

**The same design, cleaner.** No new color, no new font, no new shape. What went away: a small label above a title, arrows at the end of links, a box in a box, icons that turned forever in the demos, the same number read twice.

**What is on has an outline** (`control`), on top of its background. Ruled out: a stronger background. Two grounds at 3:1 from each other would make a chosen filter louder than the main button of the screen.

**Thin lines stay thin.** `line` and `button-line` are under 3:1 and only separate: titles, space and words tell the boxes and the buttons. Ruled out: making them darker for everyone, which would turn each screen into a grid. Who needs more asks the computer for it, and the tokens answer (`prefers-contrast`).

**With more contrast, a pale background becomes an outline**, for counters, avatars and the empty part of a `Progress`. Ruled out: a darker background. It was tried, and the text of a counter and the green part of a bar were then harder to read than before asking for anything. The contrast of these modes is now measured like the rest.

**Only the tokens know the theme.** No rule of a component starts with `[data-theme=light]` any more, and a test checks it. An app that follows the computer has no `data-theme`: in the light theme, its counters and its avatars could hardly be seen.

**Sizes stay in pixels.** The zoom of the browser makes the text bigger, and the pages hold at 400%. Ruled out for now: `rem`, which would also follow the size of text set in the browser, but would no longer give the numbers of the guidelines to HeroUI Native.

**Only what the reader asks of the computer is `!important`:** less motion, more contrast, a high contrast theme. It has to win over the theme and over the accent of the app. Everything else gives way to a class of the app, so the resets weigh nothing (`:where()`).

**What appears is said by a place of our own** (`lib/announce.ts`), there before the words are. Ruled out: a `role="status"` on the toast itself, often not read when it arrives with its text; the one of React Aria, which is not part of what it exports.

**A `Toast` with a button stays 20 seconds at least**, whatever the app asks, and 5 without one. Ruled out: a sentence in the documentation. Six seconds were in our own examples.

**A `Dialog` opens on its first action**, the one that keeps everything, and not on the close button. Its role is `alertdialog`, since it is only for decisions: its text is then read with its title.

**A name starts with what is written.** A value of `Horizon` is "Mon, Monday, 1,640 visits": whoever dictates says what they see. Ruled out: the full name alone, nicer to hear, but "Mon" does not find it. The key shown on a `Menu` item is in its name too, "Open o": it was taken out, then put back for the same reason.

**A card of a `Board` has a Move menu.** Dragging needs a steady hand, the arrow keys a keyboard. A mouse sees it on the card it is on, a finger sees it on each card. Ruled out: arrows on each card, two more buttons to look at everywhere.

**What scrolls shows the current tab, and whole what the keyboard reaches** (`lib/in-view.ts`), in `AppBar`, `Tabs`, `WindowBar`, `Board` and `Tree`. A browser is satisfied with a piece of it, and on a `Board` the arrow keys move the card instead of scrolling. Only the row or the board moves, never the page, and never under a finger or a mouse: what is being pressed would slide away. Ruled out: a "More" menu for the tabs, one more step to go anywhere.

**The close button of a `WindowBar` tab has its own place**, even when it does not show, and that place opens the tab until then. It used to lie over the end of the name: on a short one, half of it closed the project. Ruled out: showing it on every tab, one more cross per project to look at.

**The focus ring goes inside what has a neighbor**: a choice of `Segmented` or `Filters`, a day of `DateField`, the Move button of a card. Outside, it covered the outline of the choice next to it. The day that is chosen keeps it outside: on the accent, it would not be seen. In `WindowBar`, it goes around the whole tab, not around its name. In a high contrast theme, what is on is painted in `Highlight`, where only a ring in `HighlightText` is seen. Ruled out: more space between the choices, which would no longer look like one control.

**On a phone, the search of `AppBar` has its own row.** It used to disappear, and with it a way to find a page. Ruled out: a magnifier that opens it, one more step for the same thing.

**The titles find their level by themselves**, from the Page to the Section, and `level` corrects it under a title of the app. A Page inside another Page, in a demo, is neither a `<main>` nor an `<h1>`: a document has one of each.

**`role="list"` stays on lists without bullets**, even though the linter calls it redundant: Safari forgets that they are lists. The rule of the linter now allows it.

**`/` no longer goes to the search of the site.** A key pressed alone must be possible to turn off: someone who dictates types it without meaning to, and the site has no settings. The rule for apps is in the guidelines, [with the keyboard](guidelines.md#keyboard). Ruled out: a setting for a single key.

## 2026-12-23: colors in the blocks of code

**The code of the site has syntax colors**, the user asked: all white, it is not pleasant to read. It replaces "Code without syntax colors", below.

**Four colors, no more:** words of the language, text between quotes, components and tags, props. Signs and comments are `muted`, the rest is the color of the text. They stay at least 30 degrees from green, amber and red, so that a word of code never looks like a state. Most ready-made themes put red or green everywhere.

**They are tokens, `code-*`**, not colors of the site: the rule against hard-coded colors holds there too, and an app that shows code will need them. Ruled out: the identity colors, which are for marks and never for text.

**With sugar-high, pinned to an exact version.** A few kilobytes, no dependency, and it gives words rather than HTML, so nothing is injected in the page. Ruled out: Shiki, more exact but much heavier, for short examples; a highlighter of our own, to maintain.

## 2026-12-23: the design system on claude.ai is built from here

**A command builds it, and every change that it shows sends it again**, the user asked: it must always be up to date. `bun run design-system` writes every file from the repository; Claude sends them with the artifact tools. It replaces the copy written by hand, in French, that lacked a dozen components.

- **The previews are the examples of the site**, compiled with the components. Ruled out: previews written again by hand, which would drift from the code at the first change.
- **One card per exported component**, with the text of its page and its props, read in the types. The old "Ecran" cards, mockups of whole screens that the repository does not hold, are removed.
- **React 19 comes with it, as files.** The components need 19.2 or later; the design system loads React 18 from a CDN unless told otherwise.
- **Sent in "replace" mode**: what the repository no longer has leaves claude.ai too. The index read from claude.ai keeps its marker and title.
- **Before the pull request is merged**, as part of the change. claude.ai can then be ahead of npm, as `main` is.
- **A record and a hook, not a test.** `docs/design-system.json` holds the fingerprint of what claude.ai shows; a hook sends Claude back while it differs. Ruled out: a test in `bun run check`, which would block every person and the CI, who cannot reach claude.ai.
- **Ruled out:** the `editing: "code"` mode of the design system, which tells readers to run a `/design-sync` command this repository does not use. The README of the design system says where it comes from instead.

## 2026-12-23: tiers, neutral states, a bar per row, identity colors

Four needs sent by a game that will use the design system, written to serve any app. The user asked for all of them.

**A level is a count of marks (`Tier`).** Ruled out: a color, taken by the states; a shape, taken by the kinds; a letter alone, which does not scan down a long column. The marks take the color of the text, lit or not, so the count does not depend on seeing colors.

**Neutral states need no new color.** Waiting, paused, on the way stay gray, `muted` or `info`, each with its own icon. Three icons are added for them: `pause`, `hidden`, `exit`. Ruled out: gray, blue or violet state tokens. A blue would meet an accent, and a fourth state color would make the dashboard less calm. Borrowing `warn` is named as a mistake in the guidelines.

**A share on every row is `Progress`, smaller.** `size="small"` and `limit`, a mark at a ceiling the bar cannot go past. The bar stays gray while all is well. Ruled out: a gradient, refused by the guidelines, and a small Horizon or Dial, which are signatures and stay one per screen.

**Five identity colors, for who a mark belongs to.** `identity-1` to `identity-5`, and `Identity`, a swatch and a name. They were computed, not picked by eye: at least 30 degrees from green, amber, red and the eye of the logo, seen at 3:1 on the page, in a box and on a `screen`, and checked for people who see colors differently with the validator of the dataviz skill. In order, neighbors stay apart; the first three stay apart from each other, whatever their place, so a map can use them. No set of five can do that for all of them: from the fourth, the name carries the weight.

- **They share hues with the accents** (cyan with teal, iris with violet, plum near orchid and rose). The wheel has no room left. Accepted: the accent is on what you can do, identity only on marks and swatches, always with a name.
- **Ruled out:** a palette per app, which every app would have to validate again; more than five, which no reader would tell apart; hiding the state colors from it by lightness alone.
- **Mine against the others** uses no identity color: the color of the text against `muted`.

**An app does not redefine an `--ih-` variable**, apart from importing its accent. It writes its own variables, with its own prefix, from the `--ih-` ones, and says so here first. Ruled out: documenting how to override `--ih-` variables. It would let apps drift apart, and a new version could break them without warning.

## 2026-12-23: the site follows the releases

**The site is updated when a version is published, not at each merge**, the user decided. It shows what `bun add` installs. It replaces "Built from `main`, on every push", below, which accepted a site ahead of npm.

**Called by the Release workflow, after npm.** Ruled out: starting on the release by itself. The site would go out even when the checks or the publication fail.

**It can still be run by hand**, to correct a text without publishing a version.

## 2026-12-23: `main` is protected

**Everything goes through a pull request with a green CI**, administrators included, now that the repository is public. Nobody is in the bypass list: in an emergency, an administrator can turn the ruleset off, which is a deliberate act. The settings are in the [README](../README.md#once-before-the-first-release).

**No approval required.** There is one maintainer, and GitHub does not let anyone approve their own pull request: requiring one would block everything. To be changed when someone else joins.

**Squash or rebase, no merge commit.** The history of `main` is already a straight line.

**The version pull request keeps its click.** Its checks wait for "Approve workflows to run". Ruled out for now: a GitHub App or a personal token for the bot, which would remove the click but add a key to keep.

**The npm token lives in the `npm` environment, limited to the tags `v*`.** As a secret of the repository, any workflow could read it.

## 2026-12-23: a page is signed after each change of its component

**A test, not only a note.** The user wants the page of a component reviewed each time the component changes. A rule in CLAUDE.md can be forgotten: a fingerprint of the code and the style of each component makes the tests fail until someone says the page was read again. A hook tells Claude Code earlier, when it finishes, but only the test counts: it also covers people, and the CI.

**The command wants names.** There is no "sign everything": it would end up being the reflex. A page that stays right without a change is a valid review, so the test cannot ask for a change in `docs.ts`.

**By component, and not for what they all share.** `tokens.json`, `lib/` and the rules on `.ih-root` are left out: one line there would ask for 47 reviews, which nobody would really do. [component-docs.md](component-docs.md) says what to look at instead.

**Ruled out:** having the pages written by a model on every change, in the CI. A page would change without anyone having seen the component.

## 2026-12-23: React Native will take the place of the phone view

**The phone view stays for now, and React Native components replace it later**, the user decided. `ui-react` at the size of a phone is a stand-in until `ui-native` exists.

## 2026-12-23: a phone that runs, not a video

**The examples run in the phone.** HeroUI shows a video of its native app. Here the same example runs in a frame 390px wide, so nothing has to be filmed again after a change, and trying it shows what is wrong: it is how the controls stuck at 36px were found.

**A frame (`<iframe>`), not a narrow box.** The rules for phones depend on the width of the page, and drawers, dialogs and toasts are placed against it. In a narrow box they would follow the window of the computer.

**It says "Phone", not "Native".** What it shows is `ui-react` in the browser of a phone. "Native" is kept for `ui-native`, when it exists.

**No QR code for now.** HeroUI has one to open its app. Ours would lead to a site that is not online yet.

## 2026-12-23: the props come from the types, the rest is written by hand

**The tables of props are read in the code.** The type, the default value and the comment of each prop come from the components when the site is built. A table written by hand would be wrong at the first change. The descriptions live next to the props, where the editor of an app shows them too, and a test refuses a prop without one.

**With the parser of Vite, not a documentation tool.** TypeScript 7 no longer has the JavaScript API that react-docgen-typescript or TypeDoc rely on, and Vite already ships a parser. `apps/web/scripts/api.ts` only knows the ways this repository writes props, and throws on anything else.

**When to use a component, its keyboard and its accessibility are written by hand**, in `docs.ts`: no type says them.

**One page per component file.** A component shown on several pages has its props on one of them only, and the others link to it.

## 2026-12-18: drawings, not miniatures, on the overview of the components

**Each component gets a small hand-drawn picture**, as on the overview of MUI. Ruled out: the real components shrunk down. They would be unreadable at that size, would take the focus and the keyboard, and would load every example at once. The drawings use the tokens, so the page still follows the theme and the accent.

## 2026-12-18: orchid and rose

**Two more accents, orchid and rose, in the style of teal.** The user liked the weight of teal: soft in the dark theme with dark text on the button, deep in the light theme with white text. Orchid and rose follow it. They sit in the only part of the color wheel left: yellow and green say a state, blue and violet are taken. Rose stays about 30 degrees away from the red of `danger` (334 against 4 to 5), a little closer than teal is to green (about 35).

## 2026-12-18: the second overview, neutral names, blue and teal

**The second overview is kept**, at `#/`; the first one is removed. It replaces "two overviews, side by side", below.

**The site names no real project.** Examples and demos use neutral names (`atlas`, `shop`, `blog`, `docs`), at the request of the user: the site presents the design system, not the apps that use it.

**Two more accents, blue and teal.** The user asked for a blue and a green. A green accent goes against the guidelines: green says "done", and a green main button would read as a success. Offered a teal, a true green that would change the rule, or no green: the user chose **teal**, a blue green at 176 to 179 degrees, where `ok` is at 141 to 145. The rule "an accent is never green, amber or red" stays. Like violet, blue and teal pass the contrast tests in both themes; blue puts white on the button, teal puts the dark of bone on it in the dark theme.

## 2026-12-18: two overviews, side by side

**The alternative overview lives at `#/alt` until the user picks one.** The first one presents; the second one shows off, with the components live and the theme, accent and language chosen on the page. Keeping both for a while lets them be compared in the browser rather than on screenshots. The one not kept is removed, not hidden.

## 2026-12-18: a site for the design system

**The gallery is the site, on GitHub Pages.** `apps/web` already had every example, the theme, accent and language switches, and read the sources. It gained an overview, a get started page, the foundations and one page per component with its code. Ruled out: Storybook, Ladle, Starlight, Fumadocs or VitePress. Each one would mean writing the examples a second time in its own format, another dependency to keep up to date, and a site that does not look like the design system it presents.

**One file per example.** The Code tab shows the file that runs, read by Vite with `?raw`: the code shown can never drift from the example. Each file only imports from the packages, so it can be copied as is.

**Code without syntax colors.** Color only says something here, and a highlighter would be one more dependency. Monospace on a box, with a copy button.

**Routes in the hash** (`#/components/button`). GitHub Pages serves a single `index.html` and has no fallback for the other paths: a reload of `/ui/components/button` would answer 404.

**Built from `main`, on every push.** The site can be ahead of npm for a while; that is accepted, since it shows the design as decided. While the repository is private, the workflow is skipped: Pages needs a public repository on a free organization.

## 2026-12-17: another logo in the bars

**`AppBar` and `WindowBar` take a `logo`.** The skull is not free to use, and both bars always showed it: nobody else could have used them. The skull stays the default, so nothing changes for the Industrieh apps. Any other logo gets the height of the skull, so the bars keep their proportions. `null` shows none.

Ruled out: an option on `Logo` itself. `Logo` is the skull, and stays only that.

## 2026-12-17: the logo is not under the MIT license

**The code is free to use, the logo is not.** The visor skull belongs to Industrieh, all rights reserved. Copying it along with the repository or a package is allowed, because cloning and installing do it. Showing it in another product is not. The terms are at the end of `LICENSE`, at the root and in `ui-react`: that is the file people read, and the one npm ships. `ui-styles` holds no drawing of the logo, its license does not change.

The `license` field of `ui-react` stays `MIT`, which is true for its code.

## 2026-12-17: public packages, on npm

**The packages are public, on npm, and the repository becomes public.** It replaces "GitHub Packages" and "Nothing is published for now", below. An app installs them with one command, without a key or an `.npmrc`, and can take starmap and `ui-react` together: the limit of GitHub Packages is gone. Nothing is published yet: the first release waits for the user.

**Published the same way as starmap.** Same workflows (CI, Version, Release), same scripts, same names of commands, same Changesets configuration, same MIT license. One way to release to learn and to fix. It replaces "`bun publish` without a script", below: that choice was sound for this repository alone, but two ways of releasing cost more than one script. The pull request of starmap that changes how it publishes is left out, on request: it will come later.

What follows from it:

- **Beta first**, as in starmap: versions come out as `0.1.0-beta.N` until `bunx changeset pre exit`.
- **Each package has its own version.** They used to move together. A change of CSS alone no longer releases `ui-react`, unless its version of `ui-styles` goes out of range.

What differs from starmap, and why:

- **Bun 1.4.5**, already the version of this repository, where starmap is on 1.3.11.
- **The build comes first in the CI.** The types and tests of `ui-react` read the `dist/` of `ui-styles`.
- **Node 20 and up**, where starmap starts at 18: the components use `toSorted()`.
- **React is installed for the test of the packages**, which draws a page on a server.

## 2026-12-17: everything in English

**The whole repository is in English:** docs, comments, code, tests, file names, gallery, commit messages. It replaces the first choice, docs and comments in French with code in English. `bun run check` fails on text with French characters (`tests/english.test.ts`).

One exception, because it is what the product does: `packages/ui-react/src/lib/labels.ts` holds the French translation of the words written by the components, for apps in French.

**Numbers follow the language too.** 12,480 and 40% in English, 12 480 and 40 % in French (`lib/format.ts`). They were always written the French way before.

## 2026-12-17: this repository is the source of truth for the design

**The design changes here, and nowhere else.** Colors in `tokens.json`, rules in `docs/guidelines.md`, components in `packages/`, logo in `brand/`. The design system on claude.ai becomes a copy, useful for drawing mockups: when it contradicts this repository, this repository is right. It replaces the earlier rule, where the design system on claude.ai was the reference.

**Nothing is published for now.** `release.yml` only runs by hand. Changes pile up in `.changeset/`: the first published version, 0.1.0, will hold all of them.

**A trace of everything.** What is done goes into `docs/LOGS.md`, what is chosen goes here. Claude Code is sent back when it finishes a change without logging it (`.claude/hooks/log-reminder.ts`).

## 2026-12-17: the foundation

**Our design, on React Aria.** The look already existed in the guidelines. What was missing was the behavior of lists, calendars and menus. React Aria brings it without any style, and also covers tables and trees. Ruled out: HeroUI web, whose look we would have to follow at every update; Base UI, with no calendar or table; writing it all ourselves, because of the keyboard and accessibility.

**HeroUI Native on mobile.** WargameApp uses it and it works well. It gets the colors of the guidelines through a theme. `ui-native` will be created when WargameApp needs it.

**No package for Tauri.** A Tauri app shows a web page: it uses the web components. The only two that make sense nowhere else, `WindowBar` and `Launch`, are in `ui-react/desktop`.

**Styles in a package without React.** Another library (Vue, Svelte) will be able to reuse the same classes.

**One accent per app.** WargameApp keeps its violet. An accent changes four colors: `action`, `action-hover`, `on-action`, `accent`. State colors never move.

**GitHub Packages.** Free and private. Accepted limit: the `@industrieh` scope points to a single registry per app, so an app cannot take `ui-react` from there and `starmap` from npm. If that happens, publish starmap on GitHub Packages as well, or move to private npm.

**`bun publish` without a script.** Since Bun 1.4, `bun publish --filter` publishes in dependency order, writes the right versions in place of `workspace:` and skips what is already online. The scripts of starmap are not needed here. The key goes through `.npmrc`: `NPM_CONFIG_TOKEN` does not apply to a registry chosen by scope, checked on Bun 1.4.5.

## 2026-12-16: the design

**Plain and clean, without pixels.** Ruled out: the pixel style of the first logo. The request is a plain, very clean interface that is pleasant to use. The reference is the cleanliness of GitHub, with the softness of the boxes from the "Habitacle" direction and the horizon as a signature.

**Color signals, it does not decorate.** When all is well, nothing is bright. Green, amber and red tell a state, always with a word or an icon.

**The shape tells the kind of object, the color tells its state.** In Orbit, every kind of branch had its own color, competing with those of the states.

**Undo rather than confirm.** A reversible action happens right away. Only a permanent deletion asks for confirmation.

## Choices that belong to one app

They are not part of the design system.

- **Orbit**: the color of a ticket status or type can be set, among gray, accent, green, amber and red (2026-12-17).
