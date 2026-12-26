# Keeping the pages of the components right

Every component has a page on the site: what it is, when to use it, examples, props, keyboard, accessibility. **A component and its page change together, in the same commit.** This page says how. It is written for Claude and for anyone who edits a component.

## In short

```sh
bun run docs:review                # the pages to read again, and why
bun run docs:review button toast   # these ones were read again, and are right
```

1. Change the component.
2. `bun run docs:review` lists its page.
3. Read the page next to the code, and correct what is no longer true.
4. Look at it in the site, on "Computer" and on "Phone".
5. `bun run docs:review <names>`, with the names of the list.
6. Commit `apps/web/docs-reviews.json` with the rest.

**Step 5 is a signature.** Never run it to make a test pass, never on a list you did not read. A page that needs no change is a fine result, as long as it was read. If the component is not finished, leave the test failing and say so.

## Where each part of a page comes from

| On the page                                                                    | Written in                                                    | Follows the code by itself                |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- | ----------------------------------------- |
| Props, types, defaults, required                                               | The types and the destructuring of the component              | Yes                                       |
| What a prop does                                                               | The comment above the prop, in the component                  | No, reread it                             |
| Import line                                                                    | The exports of the component                                  | Yes                                       |
| Name, sentence at the top, family                                              | `apps/web/src/catalog.ts`                                     | No                                        |
| About, when to use it, notes of the examples, keyboard, accessibility, related | `apps/web/src/docs.ts`                                        | No, reread them                           |
| Examples and their code                                                        | `apps/web/src/examples/<page>.tsx` and `<page>.<example>.tsx` | The types are checked, not the usefulness |
| Drawing on the overview                                                        | `apps/web/src/site/pictos.tsx`                                | No                                        |

One page can describe several files: "Status and Tag" covers `status`, `tag`, `counter`, `kbd` and `avatar`. `files` in `catalog.ts` says which.

## A component changed

Start from the difference (`git diff main -- packages/ui-react/src/components/<file>.tsx`), and look for what it makes false.

| What changed                            | What to read again                                                                                                          |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| A new prop                              | Its comment. `about` if it changes what the component is for. An example if you have to see it to understand it.            |
| A new value of a prop (`variant`)       | The comment of the prop, and the main example if it shows every value.                                                      |
| A default                               | Every sentence that says "by default", and the examples that relied on it.                                                  |
| A prop renamed or removed               | The comments of the other props, `docs.ts`, the examples. Then a `minor` changeset with the steps to follow.                |
| The keyboard or the focus               | `keys` and `accessibility`. **Try the keys in the browser**, do not deduce them from the code.                              |
| A role, a label, a live region          | `accessibility`.                                                                                                            |
| The style                               | Sentences about size, place or color, the drawing if the shape changed, both themes, and the phone.                         |
| When to use it                          | `use` in `catalog.ts`, `use` and `instead` in `docs.ts`, `docs/guidelines.md`, and the pages that link here with `instead`. |
| Only the inside, with the same behavior | Read the page once all the same: that is when a mistake shows.                                                              |

The pages that name this component matter too: `grep -n "<Name>" apps/web/src/docs.ts apps/web/src/catalog.ts`.

## A new component

In this order. `bun run check` fails for each step marked with a star, through TypeScript or a test.

1. The component in `packages/ui-react/src/components/<file>.tsx`, with a comment on the component\* and on every prop\*. Its style in `packages/ui-styles/src/components/<file>.css`, added to the list of `components.css`\* next to its family: the order of the list is the one of the rules.
2. Its export in `index.ts`. In `desktop.ts` if it only makes sense in a desktop app, in `docs.ts` if it only does in a page to read, a site of docs or a guide.
3. Its page in `catalog.ts`\*. Its own page if people look for it by name, or `files` of an existing page if it never goes without the other.
4. Its main example, `examples/<page>.tsx`\*: the most common use, short enough to copy, with neutral names (`atlas`, `shop`, `blog`, `docs`).
5. Its entry in `docs.ts`\*. More examples, one per question people would ask, each listed there\*.
6. Its drawing in `pictos.tsx`\*.
7. In `catalog.ts`, `edges: true` if it touches the edges of a phone, like a bar or a whole page.
8. The other way round: add it to `related` and `instead` in the pages that should lead to it.
9. Its tests in `packages/ui-react/tests`: what it writes, and what it does if it reacts to something. [Below](#what-it-owes-the-app), where each goes. Then a changeset.
10. `bun run docs:review <file>`\*, once the page was read in the site.

### What is already there

`packages/ui-react/src/lib/` holds what several components need, written and tested once:

| For                                              | Use                                                     |
| ------------------------------------------------ | ------------------------------------------------------- |
| A value that the app holds, or not               | `useValue`, `useNumber` between two bounds              |
| An element around a content that can be left out | `hasContent`: `n > 0 && n` gives `false`, a data `null` |
| The color and the icon of an item                | `lookOf`                                                |
| A title, and the level of the titles under it    | `useHeading`                                            |
| A word, a number                                 | `useLabels`, `useFormat`                                |
| A place in a range, a step                       | `shareOf`, `clamp`, `snap`                              |
| A key that closes, a key that is not ours        | `closeOnEscape`, `isShortcut`                           |
| What appears and has to be said                  | `useAnnounce`, `useAnnounceContent`                     |
| What can leave with the focus inside, even alone | `useReturnFocus`                                        |
| An item that leaves while its list stays         | `useKeptFocus`                                          |
| A field of React Aria that gets the focus back   | `hearBack`: the field hears it, the app does not        |
| A field whose list opens while it has the focus  | `keepPlace`: once it is gone, Tab goes on from there    |
| What takes the focus as it opens                 | `giveFocus`: the page stays where it is                 |
| Whether the focus is on an element, or inside it | `holdsFocus`, in a frame and a shadow root too          |
| A row that scrolls                               | `useCurrentInView`, `revealFocused`                     |
| A list that has just opened                      | `revealCurrent`: its current page is in sight           |
| A dialog that opens, and what opens from it      | `showDialog`, `AboveContext`                            |
| What opens at the end of the page                | `keepTheme`: dark, when it opens from a `Box screen`    |
| A text to copy, and to say that it is            | `useCopy`                                               |
| A link to a part of the page                     | `useSectionLink`: the focus goes to the title too       |
| The part of the page being read                  | `useCurrentSection`                                     |
| Dark or light, as the page has it                | `useTheme`                                              |
| A click that is the browser's, for a new tab     | `opensElsewhere`                                        |
| The words of a code, each with its kind          | `highlight`, `languageOf` for the name of a file        |
| What answers a typed text, the best first        | `search`, then `inGroups` for its titles                |

And in `components/`: `Link`, which goes through the router of the app, in place of a bare `<a>`\*. Then five that are not exported: `LinkOrButton`, `Popover`, for whatever opens from a button, `Fold`, for a navigation that is a list in a column and a box to open elsewhere, `Anchor`, for a title that is the link to its place, and `useFieldNote`.

### What it owes the app

- What the app gives it is on the page. All that it writes has its line in `WRITTEN`, in `content.test.tsx`, and a prop that only changes how it looks has one in `DRAWN`.
- A callback gives a value, `onChange(value)`, `onSelect(id)`, or nothing at all, `onClose()`. Never the event: an app can give a function that takes something else. Each one has its line in `gestures.test.tsx`.
- Its style stops at what it writes itself. What an app writes in it keeps its own look: a rule on a bare tag goes through a child, `.ih-setting > p`. A component that takes any content goes in `PLACES`, in `styles.test.tsx`, which checks it.

### What an app gives it

Try the component with what an app gives it sooner or later: a list that is empty or arrives late, a value that is not in the list, `null`, a number out of its range, a handler that changes nothing. `packages/ui-react/tests/robustness.test.tsx` has an example of each.

No test sees the rest, look at it in a browser, 390px wide: a word longer than its place, a value at each end of a drawing, a link and a button where only text was expected.

## A component removed or renamed

Remove its page or its name in `files`, its examples, its drawing and the links to it: the tests list what is left. `bun run docs:review <old name>` takes it off the list. A new name counts as a new component.

## How to write

The [voice of the guidelines](guidelines.md) applies, in English. On top of it:

- Say what the reader gets, not how it is built: "Keeps the focus", not "Uses `aria-disabled` instead of `disabled`", unless they need it.
- One idea per sentence. No sentence that repeats the table of props.
- Props, values and code go between backticks: `size="small"`. A test checks that they exist, on this page or on a page it links to.
- Only write what you saw. A key is tried in the browser. A screen reader that was not used is "not checked" in the log.
- `instead` names a need, then the page that answers it better.

## What the checks see, and what they miss

`tests/site.test.ts` runs with `bun run check` and on every pull request. It fails when:

- the code or the style of a component changed since its page was last read again;
- a prop, or a component, has no comment;
- a component has no page, or is on two;
- an example is missing, or is not listed;
- a text names a prop, a value or a component that does not exist.

TypeScript asks for the rest: the id of a page of `catalog.ts` is a type, so a page without its text or its drawing, or a link to a page that does not exist, does not compile.

`packages/ui-react/tests/examples.test.tsx` runs axe on every example, as it is then after each of its buttons is pressed, and checks that what is written on a control is in its name. A new file is checked as soon as it exists.

When Claude Code finishes, `.claude/hooks/docs-reminder.ts` sends it back once with the list of the pages to read again.

The fingerprint of a component covers its file, the files of the folder it uses that are not exported, its props with their comments, wherever they are written, and the rules on its classes, wherever they are in `packages/ui-styles/src/`. It does not see the following. After such a change, look at the pages yourself:

- `tokens.json`, `base.css` and the rules on `.ih-root`: every component. Look at the overview, then at a page of each family, in both themes and on "Phone";
- `packages/ui-react/src/lib/`: the components that import the file. `labels.ts` changes words, in both languages;
- `icons.ts`: the page of Icon, and the examples that use the icon;
- `docs/guidelines.md`: the sentences of `catalog.ts` and `docs.ts` that repeat the rule;
- a new version of React Aria: the keys of Select, Menu, Combobox, DateField and Tooltip.

No test knows whether a sentence is true. That is what the review is for.

## Later, with React Native

The "Phone" view shows `ui-react` at the size of a phone. It is there while `ui-native` does not exist. Once it does, its components take that place, with their own examples, props and reviews: see [the decision](decisions.md).
