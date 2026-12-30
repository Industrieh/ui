import type { PageId } from './catalog'

/**
 * What the page of each component says around its examples and its props. The props themselves
 * are not here: they are read in the types of `ui-react`, with their comments.
 *
 * In a text, what is between backticks shows as code, and between double asterisks in bold.
 */
export interface Doc {
  /** What it is and how it behaves, one paragraph per item. */
  about: string[]
  /** When to use it. */
  use: string[]
  /** When another component does it better: the need, then the page of that component. */
  instead?: [need: string, id: PageId][]
  /** The other examples, in `examples/<id>.<file>.tsx`. */
  examples?: { file: string; title: string; note: string }[]
  /** The keys it answers to, then what they do. */
  keys?: [keys: string[], does: string][]
  /** What it does for screen readers and the keyboard, and what is left to the app. */
  accessibility: string[]
  /** Pages worth reading next. */
  related: PageId[]
}

const PRESS: [string[], string] = [['Enter', 'Space'], 'Presses the button that has the focus.']
const LIST_KEYS: [string[], string][] = [
  [['↑', '↓'], 'Moves in the list.'],
  [['Home', 'End'], 'Goes to the first or the last choice.'],
  [['Page Up', 'Page Down'], 'Goes up or down by what the list shows at once.'],
  [['A–Z'], 'Goes to the choice that starts with these letters.'],
  [['Enter', 'Space'], 'Chooses.'],
  [['Esc'], 'Closes without choosing.'],
]
/** A chart is gone along like a slider: the browser does it. */
const CHART_KEYS: [string[], string][] = [
  [['←', '→'], 'Reads the place before, or the one after.'],
  [['Page Up', 'Page Down'], 'Goes further.'],
  [['Home', 'End'], 'Reads the first place, or the last.'],
]
const RANGE_KEYS: [string[], string][] = [
  [['←', '→', '↑', '↓'], 'Moves by one `step`.'],
  [['Page Up', 'Page Down'], 'Moves by a larger step.'],
  [['Home', 'End'], 'Goes to `min` or `max`.'],
]

export const docs: Record<PageId, Doc> = {
  button: {
    about: [
      'Does something on click: create, send, delete. Its text starts with a verb and says what will happen, so that it can be read on its own.',
      'Five looks tell how much it matters. The primary one carries the accent of the app, and there is only one per screen. Every other prop of `<button>` goes through: `disabled`, `type`, `form`. It has `type="button"` by default: write `type="submit"` in a form.',
    ],
    use: [
      'The main action of a screen, with `primary`.',
      'An action on a box or a row, with `size="small"`.',
      'A link that has to look like a button, with `href`.',
    ],
    instead: [
      ['A few words in a text, that lead to another page', 'link'],
      ['More than three actions on the same item', 'menu'],
      ['A choice that stays on, like a view or a period', 'segmented'],
      ['A setting to turn on or off', 'checkbox-switch'],
    ],
    examples: [
      {
        file: 'icon',
        title: 'Small, and without text',
        note: 'An icon alone needs a `label` for screen readers, and a Tooltip for everyone else.',
      },
      {
        file: 'busy',
        title: 'In progress',
        note: 'Click it: the text says what is happening, and more clicks do nothing. It keeps the focus, which `disabled` would lose.',
      },
      {
        file: 'link',
        title: 'As a link',
        note: 'With `href` it is a real `<a>`: it opens in a new tab with a middle click. It takes neither `disabled` nor `busy`.',
      },
    ],
    keys: [PRESS],
    accessibility: [
      'Without text, `label` is required: it is the only name a screen reader can read. With a text, it starts with the same words, the ones someone who dictates will say.',
      '`busy` sets `aria-disabled`: the button is still reached with Tab. Give `aria-disabled` yourself to a button that turns off when it is pressed: `disabled` would lose the focus.',
      'Disabled: write the reason next to it. A disabled button cannot show a Tooltip.',
    ],
    related: ['link', 'tooltip', 'menu', 'dialog'],
  },

  link: {
    about: [
      'A link in a text: underlined in a paragraph, and in the color of the words around it. Everything else of an `<a>` goes through: `target`, `download`, `aria-label`.',
      'With `navigate` on UiProvider, a page of the app opens without loading everything again. Another site, a new tab, a file or a place in the page stay with the browser.',
    ],
    use: [
      'A word or a few in a sentence, that lead to the page they name.',
      'A link that the app draws itself, to have it go through its router.',
    ],
    instead: [
      ['A link that has to look like a button: `href` on it', 'button'],
      ['A whole row that leads somewhere', 'box-list'],
      ['The pages of the app', 'app-bar'],
    ],
    examples: [
      {
        file: 'elsewhere',
        title: 'In a new tab',
        note: 'The icon says it, and its `label` says it to screen readers.',
      },
    ],
    keys: [[['Enter'], 'Follows the link that has the focus.']],
    accessibility: [
      'Its words say where it leads, even out of their sentence: "the logs of the last run", not "here".',
      'Out of a paragraph, nothing underlines it: a color alone would not tell it from the text. Give it a line, or a Button.',
      'A new tab takes the reader away: keep it for what they need next to the page.',
    ],
    related: ['button', 'ui-provider', 'callout'],
  },

  tooltip: {
    about: [
      'A few words above an element, half a second after the pointer stops on it, or right away when the keyboard reaches it.',
      'It wraps a single element that takes the focus, a Button or a link, and adds nothing around it.',
    ],
    use: ['What a button that only has an icon does.', 'The key that does the same thing.'],
    instead: [
      ['Something the user has to know', 'notice'],
      ['A sentence or two, on a phone too', 'explain'],
      ['Help to fill in a field: its `hint`', 'field'],
    ],
    keys: [
      [['Tab'], 'Shows it when the element gets the focus.'],
      [['Esc'], 'Hides it.'],
    ],
    accessibility: [
      'It never shows on a touch screen: nothing important goes in it.',
      'The pointer can go onto the text, to read it zoomed in.',
      'The text describes the element, it does not name it: the Button keeps its `label`.',
      '`shortcut` only shows the key. The app listens for it.',
    ],
    related: ['explain', 'button', 'status-tag'],
  },
  explain: {
    about: [
      'A short explanation that opens with a press, with a mouse or with a finger, and closes with Escape or a press elsewhere.',
      'What is pressed is a word or a number of the text, underlined with dots, or a small icon next to it.',
    ],
    use: [
      'Why a number is not the one that was expected: a rule changed it.',
      'What a word means, for who does not know it yet.',
    ],
    instead: [
      ['What a button that only has an icon does', 'tooltip'],
      ['What everyone has to read', 'notice'],
      ['More than two sentences, or something to press', 'drawer'],
      ['Help to fill in a field: its `hint`', 'field'],
    ],
    keys: [
      [['Enter', 'Space'], 'Opens the explanation.'],
      [['Esc'], 'Closes it, and goes back to the word.'],
    ],
    accessibility: [
      'The focus goes to the explanation, which is read as soon as it opens, then back to what was pressed.',
      'An icon alone needs a `label`: "About the error budget". A word is its own name, and a `label` next to it starts with this word.',
      'Nothing essential goes in it: most people never open it.',
    ],
    related: ['tooltip', 'callout', 'stats-progress'],
  },

  menu: {
    about: [
      'A button that opens a list of actions. It opens below the button, moves to stay on screen, and closes once an action is chosen.',
      'The items are data: a `label`, an `onSelect`, and an icon, a key or a line between two groups when they help.',
      'An item can also be on or off, with `checked`, or be a choice among a few, with its `options`. A check mark shows what is on.',
    ],
    use: [
      'The secondary actions of a row, a card or a page.',
      'Actions that are too rare to have their own button.',
    ],
    instead: [
      ['One or two actions', 'button'],
      ['A value to choose and to keep', 'select'],
      ['Every action of the app', 'command-palette'],
    ],
    examples: [
      {
        file: 'checked',
        title: 'What is on, and a choice',
        note: 'For two or three options that are rarely changed. A press leaves the menu open for the first kind, and closes it for the second. With the keyboard, Enter closes it and Space does not. With more options, a Drawer with Setting rows says what each one does.',
      },
    ],
    keys: [[['Enter', 'Space', '↓'], 'Opens the menu.'], ...LIST_KEYS],
    accessibility: [
      'Without text, the button is named by `label`.',
      'The focus goes into the list, then back to the button. A Dialog or a Drawer that an action opens gives it back there too.',
      'An action can remove the button itself, like "Delete" in a row: the Drawer or the Dialog that it was in takes the focus. In the page, give it to the next row, in an effect.',
      'What deletes comes last, after a line, with `danger`.',
      '`shortcut` only shows the key. The app listens for it.',
      'With `checked`, an item says whether it is on. A choice is a group named by its `label`, and says which one is chosen.',
    ],
    related: ['button', 'select', 'side-nav', 'ui-provider'],
  },

  segmented: {
    about: [
      'Every choice side by side, one of them always on. The change applies right away.',
      'Give `value` and `onChange` to hold the choice in the app, or `defaultValue` to let the component hold it.',
    ],
    use: [
      'A view: cards, board, table.',
      'A period in the header of a box, with `plain`.',
      'A filter above a list, with `filter` and the number of items.',
    ],
    instead: [
      ['More than four choices, or long names', 'select'],
      ['Choices that need a line of explanation, or values to compare', 'radio-group'],
      ['A filter that can be turned off', 'filters'],
      ['Contents that replace each other', 'tabs'],
      ['Dark or light', 'theme-switch'],
    ],
    examples: [
      {
        file: 'plain',
        title: 'In the header of a box',
        note: '`plain` removes the frame: the header already has its line.',
      },
      {
        file: 'icons',
        title: 'With icons',
        note: 'With `iconOnPhone`, a phone only shows the icons, next to a title that needs the room. Keep it for icons that everyone knows.',
      },
      {
        file: 'off',
        title: 'When it does not apply',
        note: '`disabled` is the reason itself, and is written below. The choice that was made stays in sight, for when it applies again. In a Setting, give the reason to the Setting.',
      },
    ],
    keys: [[['Tab'], 'Goes from one choice to the next.'], PRESS],
    accessibility: [
      'A group named by `label`, where each choice is a button that says whether it is on.',
      'The current choice has an outline, or a bolder text with `filter`: it never differs by its color alone.',
      'With `iconOnPhone`, the word is still the name of its button: a screen reader reads it, and who dictates can say it.',
      'Off, it is no longer reached with Tab, and the group is read with its reason.',
    ],
    related: ['tabs', 'filters', 'select', 'side-nav'],
  },

  filters: {
    about: [
      'Counts by state, above a list. A click chooses a state, and a second one lets it go: the app keeps only its items, or dims the others in a Tree.',
      'It is both the summary and the filter: with nothing to report, there is nothing to click.',
    ],
    use: ['Above a list or a tree whose items have a state.'],
    instead: [
      ['One choice always on', 'segmented'],
      ['Numbers to read, not to click', 'stats-progress'],
    ],
    examples: [
      {
        file: 'list',
        title: 'With its list',
        note: 'The app holds the state and filters its own list.',
      },
    ],
    keys: [[['Tab'], 'Goes from one state to the next.'], PRESS],
    accessibility: [
      'Each state is a button that says whether it is on, and shows it with an outline.',
      'The label holds the number and the word: color never comes alone.',
    ],
    related: ['segmented', 'stats-progress', 'box-list', 'tree'],
  },

  field: {
    about: [
      'A label, a text field, then a hint or an error. It takes every prop of `<input>`: `type`, `placeholder`, `required`, `autoComplete`, and `ref`.',
      '`onChange` receives the event, like an `<input>`: with `Checkbox`, it is the only one here that does not give the value directly.',
    ],
    use: [
      'A name, an address, a number to type.',
      'A search, with `type="search"`, `icon` and `shortcut`.',
    ],
    instead: [
      ['A value in a known list', 'select'],
      ['A date', 'date-field'],
      ['A number adjusted by a few steps', 'slider-stepper'],
      ['A search over the whole app', 'command-palette'],
    ],
    examples: [
      {
        file: 'check',
        title: 'Checked while typing',
        note: 'The error replaces the hint, at the same place: the page does not jump. It says how to fix it.',
      },
    ],
    accessibility: [
      'The label is always there. `hideLabel` only hides it on screen, when an icon already says it.',
      'The hint or the error is read with the field, and an error marks it as invalid. An error that appears is read right away, with the name of the field.',
      'A `placeholder` does not replace the label: it goes away while typing.',
      '`shortcut` only shows the key. The app listens for it and moves the focus. A key alone, like `/`, needs a setting to turn it off: someone who dictates types it without meaning to.',
    ],
    related: ['select', 'combobox', 'date-field'],
  },

  select: {
    about: [
      'A button that shows the current choice and opens the list of the others. The list is as wide as the field, or as its longest choice, which takes two lines when the window is too narrow.',
      'A choice is a text, or an object with an icon and a tone: the shape tells the kind, the color tells the state.',
    ],
    use: ['Five to ten choices.', 'A status, with its icon.', 'A setting, in a Setting row.'],
    instead: [
      ['Two to four short choices', 'segmented'],
      ['More than ten choices', 'combobox'],
      ['Choices to compare before choosing', 'radio-group'],
      ['Actions rather than a value', 'menu'],
    ],
    examples: [
      {
        file: 'controlled',
        title: 'Held by the app',
        note: '`onChange` gives the value. A choice that is not available stays in the list, and the reason is written next to the field.',
      },
      {
        file: 'groups',
        title: 'Choices in groups',
        note: 'Give its `group` to each choice. The titles come in the order of the list.',
      },
    ],
    keys: [
      [['Enter', 'Space', '↑', '↓'], 'Opens the list.'],
      [['←', '→'], 'Changes the choice without opening the list.'],
      ...LIST_KEYS,
    ],
    accessibility: [
      'The label and the current choice are read together.',
      '`name` adds the value to the form it is in.',
    ],
    related: ['combobox', 'segmented', 'menu'],
  },

  combobox: {
    about: [
      'A field that filters its list while typing. The list opens as soon as the reader comes to the field, and says when nothing matches.',
      'Only a value of the list can be chosen: any other text goes away when leaving the field.',
    ],
    use: ['A branch, a person, a country: a long list where the name is known.'],
    instead: [
      ['Up to ten choices', 'select'],
      ['A free text', 'field'],
      ['A page to go to, or an action', 'command-palette'],
    ],
    examples: [
      {
        file: 'chosen',
        title: 'With a choice already',
        note: 'The list opens with every choice, on the current one. What is typed next takes the place of its name.',
      },
      {
        file: 'groups',
        title: 'Choices in groups',
        note: 'Give its `group` to each choice. A title goes away with the last choice under it that matches.',
      },
    ],
    keys: [
      [['A–Z'], 'Keeps the choices that hold these letters, without accents or capitals.'],
      [['↑', '↓'], 'Moves in the list, or opens it on its first or its last choice.'],
      [['Page Up', 'Page Down'], 'In the list, goes up or down by what it shows at once.'],
      [['Enter'], 'Chooses.'],
      [['Esc'], 'Closes the list.'],
    ],
    accessibility: [
      'The number of results is announced while typing, but not in a Dialog.',
      'When a choice opens a Dialog or a Toast, the focus comes back to the field once it is closed, and the list stays closed.',
      'The hint or the error is read with the field, and an error that appears is read right away.',
      '`onChange` gives `null` when the field is cleared: plan for it.',
    ],
    related: ['select', 'field'],
  },

  'date-field': {
    about: [
      'A date typed part by part, or picked in a calendar. The order of day, month and year follows the language of `UiProvider`.',
      'The value is a text, `2026-12-31`, without a time or a time zone: it never moves by a day between two computers.',
    ],
    use: ['A deadline, a birthday, the start of a sprint.'],
    instead: [
      ['A period among a few: week, month', 'segmented'],
      ['A period to look at', 'timeline'],
    ],
    examples: [
      {
        file: 'range',
        title: 'From a day to another',
        note: '`min` turns off the days before in the calendar. One can still be typed, and `onChange` gives it: once the reader leaves the field, it says which day to start from, and its form is not sent. `error` replaces this message, and shows right away.',
      },
    ],
    keys: [
      [['0–9'], 'Fills the part that has the focus, then goes to the next one.'],
      [['↑', '↓'], 'Changes the day, the month or the year by one.'],
      [['←', '→'], 'Goes from one part to the other.'],
      [['Alt + ↓'], 'Opens the calendar.'],
      [['Page Up', 'Page Down'], 'In the calendar, changes the month.'],
      [['Esc'], 'Closes the calendar.'],
    ],
    accessibility: [
      'Each part has its name and its value: "month, December".',
      'The calendar reads the full date of each day.',
      'The hint or the error is read with the field, and an error that appears is read right away.',
      '`onChange` gives `null` once every part is erased: plan for it. While only some are missing, the app hears nothing and still holds the last whole date.',
    ],
    related: ['field', 'timeline', 'ui-provider'],
  },

  'radio-group': {
    about: [
      'Every choice in sight, one per row, with what tells them apart: a second line in `detail`, the values to compare in `aside`. The whole row can be pressed.',
      'Nothing is chosen at first, unless the app says so: a choice that matters is made by the reader, not left as it was.',
    ],
    use: [
      'A plan, a machine, a delivery: what each choice brings has to be read before choosing.',
      'In a flush Box whose title already says what to choose, with `hideLabel`: the rows go to its edges.',
    ],
    instead: [
      ['Two to four choices of a word or two', 'segmented'],
      ['Many choices that a name is enough to tell apart', 'select'],
      ['More than one choice', 'checkbox-switch'],
      ['Rows to open, not to choose from', 'box-list'],
    ],
    examples: [
      {
        file: 'box',
        title: 'In a box, held by the app',
        note: '`value` is `null` until something is chosen. The button says what is missing, then what it will do.',
      },
    ],
    keys: [
      [['Tab'], 'Goes to the current choice, or to the first one. Once more, it leaves the list.'],
      [['↑', '↓', '←', '→'], 'Goes to the next choice, or to the one before, and chooses it.'],
      [['Space'], 'Chooses the one that has the focus, when nothing is chosen yet.'],
    ],
    accessibility: [
      'It is a real group of radio buttons, named by `label`. Each one is read with its name first, then with the rest of its row.',
      'A choice that is off says why: `disabled` is the reason itself, "Not in Paris yet", and is written below the choice. The arrow keys go past it.',
      'With `name`, a form sends the value.',
    ],
    related: ['segmented', 'select', 'checkbox-switch', 'action-bar'],
  },

  'checkbox-switch': {
    about: [
      'Two controls that look alike and do not mean the same thing. A **Checkbox** selects or accepts: nothing happens until a button is pressed. A **Switch** is a setting: it applies right away.',
      '`Checkbox` takes the props of `<input>`, and its `onChange` receives the event. `Switch` gives the new state, `true` or `false`.',
    ],
    use: [
      'Checkbox: rows to select, conditions to accept.',
      'Switch: an option of the app, alone or in a Setting row with `bare`.',
    ],
    instead: [
      ['One choice among a few', 'segmented'],
      ['One choice in a list, each one with its details', 'radio-group'],
      ['Settings saved together', 'save-bar'],
    ],
    examples: [
      {
        file: 'all',
        title: 'Select everything',
        note: '`partial` shows a line in place of the check mark when only some of them are checked.',
      },
      {
        file: 'off',
        title: 'A Switch that does not apply',
        note: '`disabled` is the reason itself, and is written under the text. The switch stays on its side: what was chosen is not lost.',
      },
    ],
    keys: [
      [['Space'], 'Checks the box, or turns the switch.'],
      [['Enter'], 'Turns the switch.'],
    ],
    accessibility: [
      'A click on the text checks the box, or turns the switch: there is more to aim at.',
      '`hideLabel` and `bare` hide the text on screen, not from screen readers.',
      'The text says what it turns on, never "Enable" alone. When a Checkbox is disabled, it also says why: "shop#45, already closed".',
      'A Switch that is off for a reason is read with this reason, and is no longer reached with Tab.',
    ],
    related: ['side-nav', 'save-bar', 'segmented'],
  },

  'slider-stepper': {
    about: [
      'Two ways to set a number. The **Slider** is for a setting judged by its effect, like a volume: the exact number matters little. The **Stepper** goes one step at a time, for a number that matters.',
      'Both write the number and its unit in the language of the app.',
    ],
    use: ['Slider: a volume, an opacity.', 'Stepper: a zoom, a quantity, some points.'],
    instead: [
      ['The important setting of a screen', 'dial'],
      ['A large number to type', 'field'],
    ],
    keys: [
      [['←', '→'], 'Slider: moves by one `step`.'],
      [['Page Up', 'Page Down'], 'Slider: moves by a larger step.'],
      [['Home', 'End'], 'Slider: goes to `min` or `max`.'],
      [['Enter', 'Space'], 'Stepper: presses the button that has the focus.'],
    ],
    accessibility: [
      'The Slider is a real `<input type="range">`, with its label.',
      'The buttons of the Stepper say what they change: "More, Zoom". They turn off at `min` and `max`, and keep the focus.',
      '`reset` adds a third button that goes back to a given value.',
    ],
    related: ['dial', 'field', 'side-nav'],
  },

  'status-tag': {
    about: [
      'The small pieces that go in a row, a title or a card. **Status** says how something is doing, with its icon. **Tag** names a version or a kind. **Counter** is a number next to a title. **Kbd** is a key. **Avatar** is a person, by their initials.',
      'The five tones are the same everywhere: `ok` it is done, `warn` it needs a look, `danger` it is broken, `info` to know, `muted` nothing to report.',
      'A state that is neither a success, a warning nor a failure, like waiting, paused or on the way, stays `muted` and gets its own `icon`. Never borrow `warn` for it: amber would ask for a look that nothing needs.',
    ],
    use: [
      'Status: the state of an item, in one or two words.',
      'Tag: after a title, one or two at most.',
      'Counter: how many items a box or a tab holds.',
    ],
    instead: [
      ['A state that needs an explanation', 'notice'],
      ['States to count and to filter', 'filters'],
      ['A level among a few, like C, B, A, S', 'tier'],
      ['Who an item belongs to', 'identity'],
    ],
    examples: [
      {
        file: 'neutral',
        title: 'States with nothing to report',
        note: 'Gray, each with its icon: `info` for what is moving, `muted` for the rest.',
      },
    ],
    accessibility: [
      'Color never comes alone: a Status has its icon and its word.',
      'An Avatar reads the full name, and "Nobody" without one.',
      'Its color is always neutral: a color would look like a state.',
    ],
    related: ['notice', 'filters', 'box-list', 'icon', 'tier'],
  },

  tier: {
    about: [
      'A level among a few, in order: a grade, a rank, a plan. It is told by a count of marks, so it reads down a long column without a legend.',
      'No color and no shape: color tells a state and shape tells a kind. A higher tier is not better or worse, only further up. The short name, like `A`, goes in `children`, before the marks.',
    ],
    use: [
      'A grade on every row of a list or a table.',
      'Two to six levels. Beyond that, write the number.',
    ],
    instead: [
      ['A state, good or bad', 'status-tag'],
      ['A share of a total, like 64%', 'stats-progress'],
      ['A kind of object', 'icon'],
    ],
    examples: [
      {
        file: 'marks',
        title: 'Marks alone, or with a number',
        note: 'Without `children`, only the marks show. `label` always says the tier in words.',
      },
    ],
    accessibility: [
      'It is an image: `label` is read, the marks and the name are not.',
      'A lit mark is a bar and the others are dots, so the count does not depend on seeing colors.',
    ],
    related: ['status-tag', 'stats-progress', 'box-list'],
  },

  identity: {
    about: [
      'Who something belongs to: a side, a team, an organization. A small swatch of one of the five identity colors, then the name.',
      'Identity colors never tell a state, and stay away from green, amber, red and the eye of the logo. They are given in order, `color={1}` first: the first three can be told apart side by side, even by people who see colors differently. From the fourth, the name matters more.',
      'On a map, draw the marks with `fill-identity-1` to `fill-identity-5`, or `var(--ih-identity-1)`, and put the names in a legend made of Identity.',
    ],
    use: [
      'The legend of a map, or the owner of a row.',
      'Five sides at most. Beyond that, the names alone, or a filter.',
      'Mine against the others: no identity color is needed, the color of the text against gray is enough.',
    ],
    instead: [
      ['A person', 'status-tag'],
      ['A state', 'status-tag'],
      ['A kind of object', 'icon'],
    ],
    examples: [
      {
        file: 'map',
        title: 'On a map',
        note: 'The marks are squares with rounded corners: circles, triangles and stars already tell kinds. The legend gives every name.',
      },
    ],
    accessibility: [
      'The name is always written: the swatch is hidden from screen readers.',
      'A mark of the map needs its name too, as a title or in the legend.',
    ],
    related: ['status-tag', 'horizon-figure', 'tier'],
  },

  notice: {
    about: [
      'A message in the page, above the content it is about. The title says what is happening, the text gives the details, the button says what to do.',
      'It stays as long as the reason is there: it has no close button.',
    ],
    use: ['Something that needs attention now, one per screen.', 'A failure, with the way out.'],
    instead: [
      ['The result of an action', 'toast'],
      ['The error of a field', 'field'],
      ['A list with nothing in it', 'empty-state'],
      ['An aside in a text to read', 'callout'],
    ],
    examples: [
      {
        file: 'tones',
        title: 'Good news, and news',
        note: '`info` is the default tone. `ok` is for something that ended well and is worth keeping on screen.',
      },
    ],
    accessibility: [
      '`danger` is an alert: screen readers read it right away. The other tones wait for their turn.',
      'Only the message is read when it appears. The button is reached with Tab. When it leaves, alone or with the message, the focus goes back to where it was.',
      'While the app works, keep the button, with `busy`: a text in its place would lose the focus.',
      'The icon says the tone too, "Failed" or "To check": color never comes alone.',
    ],
    related: ['toast', 'status-tag', 'empty-state', 'button'],
  },

  toast: {
    about: [
      'A sentence at the bottom of the screen that confirms what was just done, with a button to undo it. This is why most actions need no confirmation.',
      'It shows as long as it is rendered: the app holds the message, and removes it in `onClose`. There is one at a time.',
    ],
    use: ['After a move, a rename, an archive.', 'After an email or a file was sent.'],
    instead: [
      ['Something to know before going on', 'notice'],
      ['A deletion that cannot be undone', 'dialog'],
    ],
    examples: [
      {
        file: 'tones',
        title: 'The three tones',
        note: 'Without `duration`, the message stays until it is closed: right for a failure, or when something is left to do.',
      },
    ],
    keys: [
      [['Tab'], 'Reaches its buttons, and stops the countdown.'],
      PRESS,
      [['Esc'], 'Closes it, when the focus is inside.'],
    ],
    accessibility: [
      'The focus does not move: the message is announced with its button, right away with `danger`.',
      'It stays above a SaveBar, an ActionBar and a TabBar, whose buttons it would hide, and above the bar of the system on a phone whose screen has no border.',
      'It lasts 5 seconds at least, and 20 with a button, whatever `duration` says: that is the time some people need to reach it.',
      'The countdown stops while the pointer or the focus is on it, and while the window is behind another one.',
      'Closed from the inside, it gives the focus back to where it was. So does its button, when it leaves alone.',
    ],
    related: ['notice', 'dialog'],
  },

  dialog: {
    about: [
      'A question that blocks everything else until it is answered. That is a high price: it is kept for what cannot be undone, and for a short form that has nothing to do with the page behind it.',
      'It is the `<dialog>` of the browser, centered above the page. The app holds `open`, and closes it in `onClose`.',
    ],
    use: [
      'Deleting for good. The button repeats the verb: "Delete", not "OK".',
      'One to three fields, with `onSubmit`: a name to give, an address to type.',
    ],
    instead: [
      ['An action that can be undone', 'toast'],
      ['The details of an item, or its values to change', 'drawer'],
      ['Settings to save', 'save-bar'],
      ['A link to share: a Button that copies it, then', 'toast'],
    ],
    examples: [
      {
        file: 'form',
        title: 'A short form',
        note: '`onSubmit` gives what was typed, under the name of each field: `<Field name="name">`. The button that sends has `type="submit"`: Enter does the same. The app closes it, or says in the field how to fix it.',
      },
    ],
    keys: [
      [['Tab'], 'Goes around the dialog, never to the page behind.'],
      [['Enter'], 'In a field of a form, sends it.'],
      [['Esc'], 'Closes it, like the close button. A list opened in it closes first.'],
    ],
    accessibility: [
      'The title names the dialog, and its text is read with it. The focus goes back to what opened it: a button, a card, or the button of a Menu.',
      'When the answer removes that button, the Drawer or the Dialog that it was in takes the focus. In the page, give it to what comes next, in an effect.',
      'The safe button comes first and gets the focus: Enter pressed too fast deletes nothing.',
      'With `onSubmit`, the first field gets the focus, and the content is not read all at once: each field says its name when the reader comes to it.',
      'A click outside does not close it: the answer is a choice.',
      'A long text scrolls, and the buttons stay in sight. On a phone, a form opens at the top: the keyboard covers the rest.',
    ],
    related: ['toast', 'drawer', 'button', 'field'],
  },

  'save-bar': {
    about: [
      'A bar at the bottom of a settings page. It appears on the first change, says how many there are, and leaves once they are saved or discarded.',
      'The app renders it only while there is something to save.',
    ],
    use: ['Settings that go together, and are saved together.'],
    instead: [
      ['A single setting, applied right away', 'checkbox-switch'],
      ['The next step of a task, always there', 'action-bar'],
      ['A question that blocks', 'dialog'],
    ],
    examples: [
      {
        file: 'live',
        title: 'On the first change',
        note: 'Turn a switch: the bar appears. Turn it back: there is nothing left to save, it goes away.',
      },
    ],
    keys: [PRESS],
    accessibility: [
      'It is announced when it appears and when its text changes, without taking the focus. When it leaves, the focus goes back to the setting it came from.',
      'What gets the focus stops above the bar, never under it, and so does a Toast. It stands above a TabBar. On a phone whose screen has no border, the bar stays above the one of the system.',
      '`busy` keeps the button readable while saving.',
      '"Cancel" and "Save changes" follow the language of the app.',
    ],
    related: ['side-nav', 'checkbox-switch', 'toast'],
  },

  'empty-state': {
    about: [
      'What a list shows when it has nothing to show: what is missing, what will come here, and the first thing to do.',
      'It has no frame of its own: it goes in the Box of the list.',
    ],
    use: [
      'A new project, before the first item.',
      'A search without results: then say what to try, without a button.',
    ],
    instead: [
      ['The content failed to load', 'notice'],
      ['The app has no open project', 'launch'],
    ],
    accessibility: [
      'The title is a text, not a heading: the one of the Box is enough.',
      'It is not announced: when a filter empties a list, the filter has to say so.',
      'Its button leaves with it, once the list has something to show: the focus goes back to where it was before.',
    ],
    related: ['box-list', 'notice', 'launch'],
  },

  'box-list': {
    about: [
      'The **Box** is the surface of every screen: a thin line, a header, some content. A **List** of `ListRow` goes in it, one row per item, with its state on the left and a date or a value on the right.',
      '`flush` removes the inner space, so that the lines of a List or a **Table** reach the edges. **Section** splits a flush Box into parts, and **HealthBars** sums up the last days of a service in a row.',
      'A Box and a Section open and close with `collapsible`, and so does a row with something in it. Each one is on its own: several can be open at once.',
    ],
    use: [
      'Items of the same kind to go through: List.',
      'Items to open or to pick, without leaving the screen: a List whose rows have `onSelect`.',
      'Values to compare: Table.',
      'What most readers leave as it is, like advanced options: `collapsible`, with a `summary` that says what is inside.',
      'A dashboard screen that stays dark in both themes, with `screen`: one per page.',
    ],
    instead: [
      ['A few numbers', 'stats-progress'],
      ['Rows that open one at a time', 'accordion'],
      ['Rows to put in order', 'sortable-list'],
      ['One choice to make, then to keep', 'radio-group'],
      ['Items that move from step to step', 'board'],
    ],
    examples: [
      {
        file: 'press',
        title: 'Rows to press',
        note: 'With `onSelect`, the whole row opens the details of its item, and `selected` marks the one that is open. What is in `aside` still works on its own.',
      },
      {
        file: 'open',
        title: 'Rows that open',
        note: 'What a row holds opens below it, and the others stay as they are. It takes the place of `href` and `onSelect`.',
      },
      {
        file: 'fold',
        title: 'A box that opens and closes',
        note: 'Closed, its `summary` says what it holds, and `summaryTone` whether it needs a look. The app can hold `open`, to open the part that has an error.',
      },
      {
        file: 'parts',
        title: 'Parts and a footer',
        note: 'Sections in place of boxes in a box: a line is enough to separate them.',
      },
      {
        file: 'screen',
        title: 'A dashboard screen',
        note: 'With `screen`, the Box stays dark in the light theme, and so does what opens from it: a list, a menu, a calendar.',
      },
      {
        file: 'table',
        title: 'A table',
        note: '**Table** takes bare rows and cells. The class `ih-number`, on the title of a column and on its cells, lines numbers up on the right.',
      },
      {
        file: 'wide',
        title: 'A table wider than its place',
        note: 'It scrolls sideways by itself, and nothing around it moves. The name of each row stays in sight, as long as it is a `<th>`, and an arrow at the end of the titles says that there is more.',
      },
    ],
    accessibility: [
      'Titles follow each other by themselves: `<h1>` for the Page, `<h2>` for a Box in it, `<h3>` for a Section in the Box. Under a title of your own, give the Box its `level`.',
      'The icon of a row says its tone in a word, "To check". `iconLabel` says it better, "Online", or stays empty when the row already says it.',
      'With `href`, the whole row can be pressed, but only its title is a link: a button, a check box or another link still works in it. A link of your own, in `title`, covers the row too. With `onSelect` alone, it is the same with a button.',
      '`selected` is for one row at a time: screen readers say that it is the current one. To pick several, put a Checkbox in the `title` of each row.',
      'HealthBars is an image: `label` says it in one sentence. The worse the day, the shorter the bar.',
      'Too wide for its place, a Table can be reached with Tab, then scrolled with the arrow keys. Its `label` says what it is.',
      'What opens and closes is a button that says whether it is open, inside the title of the Box or of the Section. Closed, it is read with its `summary`.',
      'Closed, what is inside is hidden, not gone: a field keeps what was typed. When it closes from the inside, the focus goes to its title.',
    ],
    related: ['stats-progress', 'accordion', 'sortable-list', 'empty-state', 'status-tag'],
  },

  'stats-progress': {
    about: [
      '**Stats** puts two to eight numbers of the same kind side by side, in a single box. **Progress** shows how far a total is, in one bar split by state.',
      'A number says how many, the bar says how much is left: they work well together.',
    ],
    use: [
      'Stats: the state of a project at a glance.',
      'Progress: a sprint, an import. Always with its number written nearby.',
      'Progress with `busy`: a few seconds of work, when nobody knows how many.',
      'Progress with `size="small"`: a share on every row of a list or a table, like the health of an item. Horizon and Dial stay one per screen; this bar does not.',
    ],
    instead: [
      ['One number that stands out', 'horizon-figure'],
      ['Counts that filter a list', 'filters'],
    ],
    examples: [
      {
        file: 'plain',
        title: 'On one line, in a box',
        note: 'With `variant="plain"`, there is no frame and no icon: it goes in a Box, in a Drawer or under the title of a ScreenBar. `tone` colors the value.',
      },
      {
        file: 'links',
        title: 'Numbers that lead somewhere',
        note: 'With `href`, the whole number is a link to the list behind it.',
      },
      {
        file: 'words',
        title: 'Long names',
        note: 'On a phone, a word that does not fit next to its icon goes below it, whole. One that is longer than its place is cut in two: past fifteen letters, choose a shorter one.',
      },
      {
        file: 'busy',
        title: 'Without a known end',
        note: 'With `busy`, something runs along the bar. Once it is done, `accent` is for a share that is neither good nor bad. For less than half a second of work, show nothing: a bar that blinks is worse than none.',
      },
      {
        file: 'rows',
        title: 'One bar on each row',
        note: 'With `size="small"`, the bars line up in a column. The bar stays gray while all is well, and takes `warn` or `danger` below a threshold the app chooses. `limit` marks how far it can go back up.',
      },
    ],
    accessibility: [
      'Stats is a list named by `label`: each number is read with its name.',
      'In a `plain` one, a color comes without its icon: screen readers get the word, "To check", and the number has to say it to the eye, 91%. When it does not, give the item its `icon`.',
      'Progress is an image: `label` says the total in words. It does not announce that it moves.',
      'With `busy`, its `label` is read as soon as it appears. For a reader who asked for less motion, the bar stands still: write next to it what is going on.',
      'When the number next to the bar already says it all, an empty `label` keeps the bar silent: nothing is read twice.',
      'The mark of `limit` is not read: say it in `label` too.',
    ],
    related: ['horizon-figure', 'filters', 'box-list'],
  },
  'sortable-list': {
    about: [
      'Rows with their rank, in an order that the reader sets: what goes first, what comes next. A row is dragged by its handle, with a mouse or a finger, or moved by its two buttons.',
      'The app holds the order: `onReorder` gives every `id` in the new one, and the app sorts its `items`. It goes in a flush Box.',
    ],
    use: [
      'Steps, priorities, columns: two to ten rows whose order changes the result.',
      'Rows with a `title` and a `detail`. What else there is to set on a row goes in another list.',
    ],
    instead: [
      ['Items that go from step to step', 'board'],
      ['An order among a few, by date or by name', 'segmented'],
      ['Rows to read or to open', 'box-list'],
    ],
    keys: [
      [['Tab'], 'Goes from a button to the next one.'],
      [['Enter', 'Space'], 'Moves the row by one place.'],
      [['↑', '↓'], 'Moves it too, from either of its buttons.'],
    ],
    accessibility: [
      'Dragging is never the only way: the buttons and the arrow keys do the same.',
      'Once the app has moved the row, its new rank is said out loud, "Tests, now 2 of 4". The focus stays on its button, and the row stays in sight.',
      'The first row cannot go up, nor the last one down. Their button keeps the focus all the same.',
      'Under a finger, only the handle drags: anywhere else on the row, the page scrolls.',
    ],
    related: ['board', 'box-list', 'toast'],
  },

  tabs: {
    about: [
      '**Tabs** holds contents of the same level that share the same place. Only the current one is in the page: what was typed in another tab is lost unless the app holds it.',
      '**SubNav** looks the same, and leads to pages: each one has its address, opens in a new tab, and is one step of the Back button. The app shows the page below it.',
      'With `boxed`, the tabs are the header of a Box, for a list or a table.',
      'When they do not fit, their row scrolls and the current one stays in sight.',
    ],
    use: [
      'Tabs: the parts of an item, its commits, its tickets.',
      'SubNav: the second level of an app, under one page of its AppBar or of its TabBar.',
    ],
    instead: [
      ['The pages of the app', 'app-bar'],
      ['Another view of the same content', 'segmented'],
      ['Many settings pages', 'side-nav'],
    ],
    examples: [
      {
        file: 'boxed',
        title: 'As the header of a box',
        note: 'The content has no inner space, like in a flush Box.',
      },
      {
        file: 'pages',
        title: 'Pages, with SubNav',
        note: 'Each item takes the props of a page of the AppBar: `href`, `current`, `count`.',
      },
    ],
    keys: [
      [['←', '→'], 'Goes to the previous or the next tab, and shows it. It loops.'],
      [['Home', 'End'], 'Goes to the first or the last tab.'],
      [['Tab'], 'Goes from the tabs to the content. In a SubNav, from one page to the next.'],
    ],
    accessibility: [
      'Only the current tab is reached with Tab, the arrows do the rest.',
      'SubNav is a navigation named by its `label`, whose links say which page is the current one. The arrows do nothing there.',
      'When the tab that has the focus is removed, even from its own content, the one shown in its place takes it.',
      'The content is tied to its tab: it is read with its name. With nothing to press in it, it takes the focus itself, to be scrolled with the arrows.',
    ],
    related: ['segmented', 'app-bar', 'tab-bar', 'accordion'],
  },

  accordion: {
    about: [
      'A list where a row opens to show what can be done with it. Opening one closes the other: the list keeps its shape.',
      'The content of a closed row is not in the page. It goes in a flush Box.',
    ],
    use: ['A short action on each item, without changing screens.'],
    instead: [
      ['Rows that open on their own, several at once', 'box-list'],
      ['Many details, or settings', 'drawer'],
    ],
    keys: [[['Tab'], 'Goes from one row to the next, and into the open one.'], PRESS],
    accessibility: [
      'Each row is a button that says whether it is open, and what it opens.',
      'An action in the content can close its row, or remove it: the focus goes to the button of the row, or of the next one.',
      'Do not hide something important in it: a closed row is easy to miss.',
    ],
    related: ['box-list', 'drawer', 'tabs'],
  },

  drawer: {
    about: [
      'The details of an item, in a panel on the right. The page behind it stays visible and still works: another item can be picked without closing it.',
      'The app holds `open`. A single panel at a time: a new item replaces its content.',
      'On a phone, up to 600px wide, it takes the whole width.',
    ],
    use: [
      'The details and the settings of a row, a card or a node.',
      'The values of an item to change, more than three of them, while the page behind stays in sight.',
    ],
    instead: [
      ['A question that needs an answer', 'dialog'],
      ['One action on a row', 'accordion'],
    ],
    examples: [
      {
        file: 'over',
        title: 'Above the page',
        note: 'It takes the right side of what holds it: the frame here, the whole window in an app.',
      },
    ],
    keys: [[['Esc'], 'Closes it, wherever the focus is.']],
    accessibility: [
      'The focus goes into the panel, unless the app gives it to one of its fields, then back to where it was.',
      'When a Dialog or a Menu removes the button that opened it, the panel takes the focus: the reader does not leave it.',
      'Nothing behind it is blocked, unlike a Dialog: Tab can reach the page it covers, and Escape uncovers it.',
      'On a phone whose screen has no border, its title stays below the notch and its `footer` above the bar of the system.',
      'With `inline`, it is part of the page: the focus does not go into it by itself. A reader who is inside stays there if the app changes `inline`.',
    ],
    related: ['side-nav', 'dialog', 'board', 'tree'],
  },

  'app-bar': {
    about: [
      'The header of every app: the logo and the name, the pages as tabs, then the actions of the app on the right.',
      'With `compact` it is a single row without the logo, to go below a WindowBar in a desktop app.',
      'On a phone, a Field in the bar goes below the name, over the whole width, and a CommandPalette is only its icon. When the pages do not fit, their row scrolls and the current one stays in sight.',
      'It goes away as the page scrolls, or stays at the top with `sticky`. With a TabBar after it, a phone shows the pages at the bottom, and the bar keeps the name and the actions.',
    ],
    use: ['Once, at the top of the app, above the Page.'],
    instead: [
      ['Parts of a single page, or the pages under it', 'tabs'],
      ['A screen that takes the whole window, for one task', 'screen-bar'],
      ['The projects of a desktop app', 'window-bar'],
      ['The pages of the settings', 'side-nav'],
    ],
    examples: [
      {
        file: 'compact',
        title: 'In a desktop app',
        note: 'The WindowBar already shows the logo: the AppBar keeps the pages of the project.',
      },
    ],
    keys: [
      [['Tab'], 'First shows "Skip to the content", then goes through the bar.'],
      [['Enter', 'Space'], 'On "Skip to the content", goes to the title of the Page.'],
    ],
    accessibility: [
      'The first Tab goes past the bar, for whoever reads the page with the keyboard. It needs a Page below, or a `<main>` of your own.',
      'The pages are links in a navigation, and the current one says so.',
      'A page with an `href` is a link, which a middle click opens in a new tab. With a client router, give its `navigate` to UiProvider. A page without an `href` is a button: `onSelect` does the rest.',
      'With `name` next to it, the logo is decorative.',
      'With `sticky`, what gets the focus stops below the bar, never under it. In a window less than 400px high, it goes away with the page: there would be no room left to read.',
      'On a phone whose screen has no border, its background goes under the notch, and what it holds stays below.',
    ],
    related: [
      'tab-bar',
      'page',
      'screen-bar',
      'footer',
      'command-palette',
      'theme-switch',
      'window-bar',
      'another-logo',
      'ui-provider',
    ],
  },
  'tab-bar': {
    about: [
      'The pages of an app in a bar at the bottom of the window, an icon above each name. It stays while the page scrolls: the thumb is always one press away from any page.',
      'It goes last, after the Page, in a column as tall as the window. Give the same pages to the AppBar next to it: a computer shows them at the top, and a phone at the bottom. The app has nothing to do for that.',
      'Up to 760px wide, the bar at the bottom wins. Without an AppBar that has pages, it is there on every screen.',
    ],
    use: [
      'Three to five pages that people go back and forth between, on a phone first.',
      'Short names, of one word: on a narrow phone, five of them share 320px.',
    ],
    instead: [
      ['More than five pages', 'app-bar'],
      ['Steps to do in order', 'step-nav'],
      ['One thing to do next', 'action-bar'],
      ['The pages under one of these', 'tabs'],
    ],
    examples: [
      {
        file: 'app',
        title: 'With an AppBar, and a bar to save',
        note: 'The same pages in both. Press a row: the SaveBar stands above the TabBar, and so would a Toast.',
      },
    ],
    keys: [
      [['Tab'], 'Goes from one page to the next.'],
      [['Enter'], 'Goes to the page. So does the space bar, for a page without an `href`.'],
    ],
    accessibility: [
      'It is a navigation, and its current page says so. On a phone, the one of the AppBar is not there: nothing is read twice.',
      'What gets the focus stops above the bar, never under it.',
      'On a phone whose screen has no border, it stays above the bar of the system. It needs `viewport-fit=cover` in the viewport of the page.',
      'In a window less than 400px high, each name goes next to its icon: the bar takes less room.',
    ],
    related: ['app-bar', 'page', 'save-bar', 'tabs'],
  },

  page: {
    about: [
      'The body of a screen, below the AppBar: its width, its margins, its title, and the main action on the right of it.',
      '`wide` gives it the whole window, up to 1800px, for a tree or a board: the bars around it take the same width. An empty `title` leaves it to the content, for a settings page or a Launch.',
    ],
    use: ['Once per screen.'],
    instead: [
      ['A part of a screen', 'box-list'],
      ['The first screen of a desktop app', 'launch'],
      ['A text to read, in a Page without a `title`', 'prose'],
      ['The title of a screen for one task, that stays in sight', 'screen-bar'],
    ],
    accessibility: [
      'It is the `<main>` of the page, and `title` is its `<h1>`: there is only one of each. A Page inside another, in a demo, has neither.',
      'Only one action goes in `action`: the others sit near what they change.',
    ],
    related: ['app-bar', 'footer', 'box-list', 'side-nav'],
  },

  'screen-bar': {
    about: [
      'The top of a screen that takes the whole window, for one task: a way out, the title of the screen, a few buttons. It takes the place of the AppBar, and stays in sight while the page scrolls.',
      '`onBack` or `backHref` gives an arrow on the left, to the screen before. `onClose` gives a cross on the right, to leave the task.',
      'What goes in `children` is below the title and stays in sight too: a StepNav, or Stats with `variant="plain"`. Keep it to one or two lines: a phone is not tall.',
    ],
    use: [
      'A task with several steps, on a phone above all.',
      'The page of one item, when it leads back to its list.',
    ],
    instead: [
      ['The header of the app, with its pages', 'app-bar'],
      ['Details to look at without leaving the page', 'drawer'],
      ['A title that can scroll away', 'page'],
    ],
    examples: [
      {
        file: 'task',
        title: 'A whole task',
        note: 'Between a ScreenBar and an ActionBar, the Page has an empty `title`: the one of the screen is in the bar. The three are in a column as tall as the window.',
      },
    ],
    keys: [PRESS],
    accessibility: [
      'Its title is the `<h1>` of the screen. Too long, it is cut on the screen only: screen readers read it whole.',
      'The arrow is named "Back", in the language of the app. `backLabel` says where it leads: "Back to the sites".',
      'What gets the focus stops below the bar, never under it, whatever its height.',
      'In a low window, on a phone on its side or zoomed in at 400%, it scrolls with the page: there would be no room left to read.',
      'On a phone whose screen has no border, its background goes under the notch, and what it holds stays below. It needs `viewport-fit=cover` in the viewport of the page.',
    ],
    related: ['action-bar', 'step-nav', 'app-bar', 'page', 'stats-progress'],
  },

  'action-bar': {
    about: [
      'The bottom of a screen that takes the whole window: the way back, where the reader is in a few words, and the one thing to do next. It stays in sight while the page scrolls.',
      'It goes after the Page, in a column as tall as the window: under a short page, it is still at the bottom. ScreenBar has the example of a whole task, with the two bars.',
    ],
    use: [
      'The next step of a task, below a ScreenBar.',
      'What to do with the rows that were picked in a list.',
    ],
    instead: [
      ['Changes to save or to drop', 'save-bar'],
      ['The pages of an app', 'tab-bar'],
      ['The main action of any other screen: `action`, on the Page', 'page'],
      ['What was just done', 'toast'],
    ],
    keys: [PRESS],
    accessibility: [
      'What it says is read each time it changes, without taking the focus: the reader hears "3 of 5 selected" while still in the list. Keep the bar there from the start, with "0 of 5 selected": what appears with its words is not always read.',
      'What gets the focus stops above the bar, never under it, and so does a Toast.',
      'A button that cannot be pressed yet keeps the focus with `aria-disabled`, and the words next to it say what is missing.',
      'On a phone whose screen has no border, it stays above the bar of the system. It needs `viewport-fit=cover` in the viewport of the page.',
    ],
    related: ['screen-bar', 'step-nav', 'save-bar', 'button'],
  },

  'step-nav': {
    about: [
      'Three to five steps side by side, each with its number and its name. A check mark takes the place of the number once the step is done, and the current one has a thicker ring and a bolder name.',
      'The app says which steps are `done`, which one is `current`, and which ones can be opened, with `href` or `onSelect`. The others are only a text.',
    ],
    use: [
      'A task that is long enough to ask "how much is left?".',
      'Under the title of a ScreenBar, so that it stays in sight.',
    ],
    instead: [
      ['Pages to go back and forth between', 'tab-bar'],
      ['Instructions to follow with the hands', 'steps'],
      ['A number to raise or to lower', 'slider-stepper'],
      ['How far a task that runs by itself is', 'stats-progress'],
      ['Parts that can be read in any order', 'tabs'],
    ],
    keys: [
      [['Tab'], 'Goes from one step that can be opened to the next.'],
      [['Enter'], 'Opens the step that has the focus.'],
    ],
    accessibility: [
      'Let the current step be opened too, as in the example: it is the one that was just pressed, and it keeps the focus.',
      'It is a navigation named by `label`, with an ordered list: a screen reader says how many steps there are, which one is the current one, and "done" after the name of the ones that are.',
      'The color never comes alone: a check mark for what is done, a thicker ring for the current step.',
      'The names share the width, and a short one leaves its room to a long one. Five of them fit on a phone of 320px when they are one short word each. A longer one takes two lines.',
    ],
    related: ['screen-bar', 'action-bar', 'steps', 'tabs'],
  },

  'side-nav': {
    about: [
      'What a settings page is made of. **SideNav** lists its pages, on the left: each one shows its current value, so most answers are there without opening anything. **Setting** is a row: what it sets on the left, the control on the right.',
      'SideNav also lists the pages of a guide. The app holds the current page. Setting rows go in a flush Box, or in a Drawer.',
      'On a phone, SideNav is a box that shows the current page. It opens on the list, and closes once the reader has chosen. Its own width decides: more than 280px, and it is a box.',
    ],
    use: [
      'SideNav: more than three pages of settings, or the pages of a guide.',
      'Setting: a Switch, a Select or a Stepper with its explanation.',
    ],
    instead: [
      ['The pages of the app', 'app-bar'],
      ['Two or three parts', 'tabs'],
      ['The parts of a page to read', 'table-of-contents'],
    ],
    examples: [
      {
        file: 'guide',
        title: 'The pages of a guide',
        note: 'Narrow the window, or choose "Phone": the list becomes a box, and the text comes right after it.',
      },
      {
        file: 'off',
        title: 'Settings that do not apply',
        note: '`disabled`, on a Setting, is the reason itself. It is written under the title, and the control is off, whatever it is.',
      },
    ],
    keys: [
      [['Tab'], 'Goes from one page to the next.'],
      PRESS,
      [['Enter', 'Space'], 'On its box, opens or closes it.'],
    ],
    accessibility: [
      'SideNav is a navigation named by `label`, and the current page says so. Give `href` when the pages have an address: they become links, which a middle click opens in a new tab.',
      'The title of a Setting does not name its control: give it the same `label`, hidden with `hideLabel` or `bare`.',
      'When a Setting is off, its control is no longer reached with Tab. A Switch and a Segmented are read with the reason.',
      'Once a page is chosen in the box, the box has the focus. An app that brings the reader to the title of the new page does it after that.',
    ],
    related: [
      'save-bar',
      'checkbox-switch',
      'select',
      'drawer',
      'table-of-contents',
      'command-palette',
    ],
  },

  'command-palette': {
    about: [
      'Everything the reader can reach, behind one field: the pages, the actions, the settings. It is a button that opens a list above the page. Ctrl K does the same from anywhere in the app, or Cmd K on a Mac.',
      'The items are data, as in a Menu: an `href` for a page, an `onSelect` for an action. They are found by their `label` first, then by their `keywords`, then by their `detail` and the title of their `group`. The words can be typed in any order, without accents or capitals. The best answer comes first, and Enter chooses it.',
      'The list stops at 50 items, and says how many are left. On a phone, the button is only its icon.',
    ],
    use: [
      'In the AppBar of a site of docs, to go straight to a page.',
      'In an app with many screens or many actions.',
    ],
    instead: [
      ['A list of the page to filter', 'field'],
      ['A value to choose in a form', 'combobox'],
      ['The few actions of an item', 'menu'],
    ],
    examples: [
      {
        file: 'docs',
        title: 'The pages of a site of docs',
        note: 'It opens on the pages. Type "proxy" or "variables": a part of a page only shows then, with `searchOnly`, and its `detail` says which page it is in.',
      },
      {
        file: 'remote',
        title: 'When the app searches by itself',
        note: 'With `onSearch`, `items` is what the app found, shown as it is. `busy` keeps the last answer until the next one, and never says "No result" too early.',
      },
    ],
    keys: [
      [['Ctrl K', '⌘ K'], 'Opens it, or closes it.'],
      [['↑', '↓'], 'Moves in the list, while the focus stays in the field.'],
      [['Home', 'End'], 'Goes to the first or the last item.'],
      [['Page Up', 'Page Down'], 'Goes up or down by what the list shows at once.'],
      [['Enter'], 'Chooses. With Ctrl or Cmd, a page opens in a new tab.'],
      [['Esc'], 'Closes without choosing.'],
    ],
    accessibility: [
      'The focus stays in the field, and screen readers are told which item Enter would choose. "No result" is announced.',
      'Once closed, it gives the focus back to where it was. An app that brings the reader to the title of the new page does it after that.',
      'It is a shorter way, never the only one: each page and each action is also somewhere on the screen.',
      'One per app: two of them would answer to the same key. An editor of text that already uses this key keeps it.',
      '`shortcut` only shows the key of an item. The app listens for it.',
    ],
    related: ['app-bar', 'side-nav', 'menu', 'combobox', 'ui-provider'],
  },

  'theme-switch': {
    about: [
      'The choice of the reader between dark and light, for the whole page. It writes `data-theme` on `<html>`, and the browser keeps it for the next visit.',
      'Before any choice, it shows what the page has on: its own `data-theme`, or the setting of the computer when it has none. Two of them on a page say the same thing, and so do two tabs.',
      'So that the page never shows the wrong theme for a moment as it loads, `index.html` reads the choice before anything else. The lines to copy are in "Get started", under "Dark or light".',
    ],
    use: ['In the AppBar of a site.', 'In the settings of an app, on a Setting.'],
    instead: [
      ['Any other choice between two to four words', 'segmented'],
      ['A part that is always dark, like a screen', 'box-list'],
    ],
    examples: [
      {
        file: 'setting',
        title: 'In the settings',
        note: 'It applies right away: no SaveBar for it.',
      },
      {
        file: 'held',
        title: 'Held by the app',
        note: 'With `value`, it only shows the choice and tells the next one: the app keeps it, and puts it where it wants. Here, on a part of the page.',
      },
    ],
    keys: [[['Tab'], 'Goes from one theme to the other.'], PRESS],
    accessibility: [
      'It is a group named "Dark or light", or by `label`. Each theme is a button that says whether it is on.',
      'Its words are in the language of the app, in English or in French.',
      'What the reader asks of the computer still counts: more contrast, or a high contrast theme, wins over both.',
    ],
    related: ['segmented', 'app-bar', 'side-nav', 'ui-provider'],
  },

  footer: {
    about: [
      'The end of a site, the same on every page: what it is and its license on the left, a few links on the right. It lines up with the Page, as the AppBar does.',
      'On a page shorter than the window, it comes right after the content. To keep it at the bottom, make what holds the AppBar, the Page and the Footer a column as tall as the window: `display: flex`, `flex-direction: column` and `min-height: 100dvh`.',
    ],
    use: ['Once, after the Page, on a site that anyone can visit.'],
    instead: [
      ['The page before and the page after', 'pager'],
      ['The pages of the app', 'app-bar'],
    ],
    keys: [
      [['Tab'], 'Goes from one link to the next.'],
      [['Enter'], 'Follows the link.'],
    ],
    accessibility: [
      'It is the `<footer>` of the page when it comes after the Page, not inside: a screen reader can go straight to it.',
      'Its links are a list. Each one says where it leads: "GitHub", "Legal".',
      'An app where people work has no Footer: it would be under every screen.',
    ],
    related: ['page', 'app-bar', 'link', 'pager'],
  },

  'ui-provider': {
    about: [
      'Goes around the app, once. It sets the language of the words the components write themselves, and the format of dates and numbers.',
      'Without it, the components follow the browser. They speak English and French: any other language shows English words, with its own dates and numbers.',
      'An app that has a client router and lives under a path, `/shop` for example, writes this path in each `href`, and takes it off in `navigate`: its router adds it.',
    ],
    use: [
      'The app chooses its language.',
      'The app has a client router, given to `navigate`: the links of the components, and Link, then change the page without loading it again.',
    ],
    accessibility: [
      'Set `lang` on `<html>` too: that is what tells a screen reader how to pronounce the page.',
      'It has no effect on the texts of the app: they are yours to translate.',
      'With `navigate`, a link stays a link: a middle click still opens it in a new tab.',
      'The theme is not here: it is `data-theme` on `<html>`, which ThemeSwitch changes.',
    ],
    related: ['date-field', 'link', 'menu', 'app-bar', 'theme-switch'],
  },

  'horizon-figure': {
    about: [
      'The signature of the design system. **Figure** gives the number of the screen, very large. On a phone, a long one is smaller, and never cut. **Horizon** shows where it comes from: three to nine values standing on a curved horizon, one of them lit.',
      'A ray starts from zero, so two of them can be compared. The highest one is lit at first.',
    ],
    use: ['The main number of a dashboard, over a week or a few months. One per screen.'],
    instead: [
      ['Several numbers of equal weight', 'stats-progress'],
      ['A period with what is left of it', 'timeline'],
    ],
    examples: [
      {
        file: 'linked',
        title: 'The figure follows the ray',
        note: 'Click a day: `selected` and `onSelect` let the app show its details.',
      },
    ],
    keys: [[['Tab'], 'Goes from one value to the next.'], PRESS],
    accessibility: [
      'Each value is a button that reads its label, its full name, its value and its unit: "Mon, Monday, 1,640 visits".',
      'Goes in a Box `screen`, which stays dark in both themes.',
      'On a phone the drawing changes, not the values.',
    ],
    related: ['timeline', 'stats-progress', 'box-list'],
  },

  timeline: {
    about: [
      'A period laid on the horizon: what was done each day, where today stands, what is left. A day to come is a dot, a day done is a ray.',
      'It is to be looked at, not to be clicked.',
    ],
    use: ['A sprint, a trip, a release: ten days or so.'],
    instead: [
      ['Values to select', 'horizon-figure'],
      ['A date to choose', 'date-field'],
    ],
    accessibility: [
      'It is a single image: `label` says it all in one sentence.',
      'Goes in a Box `screen`. One Horizon, Timeline or Launch per screen.',
      'On a phone, one day out of two keeps its name when there are more than eight.',
    ],
    related: ['horizon-figure', 'box-list', 'stats-progress', 'date-field'],
  },

  dial: {
    about: [
      'The one setting a screen is about, turned like the knob of a cockpit. With the mouse or a finger, on the dial; one step at a time, with the buttons below.',
      '`onChange` is called on every step while turning: wait for a pause before sending it to a server.',
    ],
    use: ['A range, a temperature, a duration. One per screen.'],
    instead: [
      ['An ordinary setting', 'slider-stepper'],
      ['An exact number', 'field'],
    ],
    examples: [
      {
        file: 'controlled',
        title: 'Held by the app, without buttons',
        note: '`step` makes it stop on round values.',
      },
    ],
    keys: RANGE_KEYS,
    accessibility: [
      'Behind the drawing is a real `<input type="range">`, which reads the value with its unit.',
      'Keep the buttons when the exact value matters: turning is not precise for everyone.',
    ],
    related: ['slider-stepper', 'horizon-figure'],
  },

  'bar-chart': {
    about: [
      'Bars to compare: a chance, a number of orders, a time. One of them is strong, the highest unless `highlight` says otherwise, and the others are gray. Its number is written on top. A finger, a mouse or the arrow keys read another one: the number on top changes, and a small bubble follows.',
      'With several `series`, each one gets its identity color, and its name next to it. The bars grow as the reader gets to the chart. When the numbers change, they go from where they are to their new place.',
    ],
    use: [
      'The chance of each result, a count for each day or each kind.',
      'Two or three things side by side on the same places, with several `series`.',
      'What a total is made of, place by place, with `stacked`.',
    ],
    instead: [
      ['More than thirty places, or a date for each value', 'line-chart'],
      ['One total, in parts', 'parts-chart'],
      ['How far one thing is, out of a total', 'stats-progress'],
      ['The three to nine values that a screen is there for', 'horizon-figure'],
    ],
    examples: [
      {
        file: 'curve',
        title: 'Into a curve',
        note: 'The same numbers, added up: the bars thin out, and a curve goes along their tops. `max` keeps the axis at 100.',
      },
      {
        file: 'rows',
        title: 'Lying down',
        note: 'With `horizontal`, a long name has the whole width, and every number is written: there is nothing to look for.',
      },
      {
        file: 'stacked',
        title: 'One on top of the other',
        note: 'The number of each part is on top, with its name. `target` draws what the total is compared with.',
      },
    ],
    keys: CHART_KEYS,
    accessibility: [
      'Tab reaches the chart once. Screen readers then say each place with its numbers, as they do for a slider.',
      'A name comes with each color. Past three `series`, two charts are easier to read than one.',
      'The names below are the first thing to go when there is no room: the one that is read stays. When every name matters, use `horizontal`.',
      '`caption` ends the sentence that the number starts: "21.4%", then "orders with 4 items".',
      'Nothing moves for a reader who asked the computer for less motion.',
    ],
    related: ['line-chart', 'parts-chart', 'sparkline', 'stats-progress'],
  },

  'line-chart': {
    about: [
      'A line, or up to five, on an axis that can be one of time. The last values are written on top. A finger, a mouse or the arrow keys read any other place, with its date. The line is smooth, and never shows a peak that is not in the values.',
      'It is drawn from left to right as the reader gets to it. Change `from` and `to`, for another period or a zoom, and it glides there. It draws fifty thousand values: only what a screen can show is drawn, and no peak is lost.',
    ],
    use: [
      'Visits, a cost or a time to answer, over days or hours.',
      'This week next to the one before, with `muted` for the one before.',
      'A long list of measures, with a zoom.',
    ],
    instead: [
      ['A few places without an order in time', 'bar-chart'],
      ['A measure that comes every second', 'live-chart'],
      ['Only the trend, next to a number', 'sparkline'],
      ['The three to nine values that a screen is there for', 'horizon-figure'],
    ],
    examples: [
      {
        file: 'compare',
        title: 'Two lines, a hole and a limit',
        note: 'A `null` leaves a hole: nothing was measured there. `muted` is in gray, and `target` is the dashed line.',
      },
      {
        file: 'many',
        title: 'Fifty thousand values',
        note: 'Zoom in: the line glides to the part that `from` and `to` ask for.',
      },
    ],
    keys: CHART_KEYS,
    accessibility: [
      'Tab reaches the chart once. Screen readers then say each date with its numbers, as they do for a slider.',
      'The axis starts at zero, so that a line twice as high means twice as much. With `fit`, it does not: say so when it can mislead.',
      'A day alone, "2026-12-31", is the same for everyone. With an hour, a date is written in the time of the reader.',
      'Give the same `dates` and the same `series` again when nothing changed, not new lists: with thousands of values, reading stays fast.',
      'Nothing moves for a reader who asked the computer for less motion.',
    ],
    related: ['bar-chart', 'live-chart', 'sparkline', 'segmented'],
  },

  'live-chart': {
    about: [
      'What is measured now, and what it was in the last seconds. The line slides without a jump, even when the measures come late or in a bunch. Give it a new list of `points` with one more at each measure.',
      'It stops by itself while it is out of sight. A button stops it for whoever wants to look: when it goes on, it is back to now.',
    ],
    use: ['The load of a server, the visitors of the moment, a download.'],
    instead: [
      ['Values that change every minute or less often', 'line-chart'],
      ['Whether it runs, and nothing else', 'status-tag'],
    ],
    keys: [PRESS],
    accessibility: [
      'Screen readers get its name and its last number, and are not told each change: say what needs a look with a Notice.',
      'What moves for more than five seconds has to stop on demand: the button is always there.',
      'For a reader who asked for less motion, the line goes from one measure to the next at once.',
      '`at` is in milliseconds, on any clock: only the time between two measures matters.',
    ],
    related: ['line-chart', 'status-tag', 'notice'],
  },

  'parts-chart': {
    about: [
      'One whole, cut in parts. The first part is the one that matters: it has the accent of the app, and the others go from a strong gray to a light one. Below, each part has its name, its share and its number.',
      'A part under a finger or a mouse stands out, in the drawing and in the list. As a `ring`, the total is in the middle, and the number of that part takes its place. Change `variant`, and one turns into the other.',
    ],
    use: [
      'The steps where something is lost, from the first to the last.',
      'What a total is made of, in two to six parts.',
      'States, with a `tone` for each part.',
    ],
    instead: [
      ['More than six parts, or parts that are close to each other: lying bars', 'bar-chart'],
      ['The progress of one thing', 'stats-progress'],
    ],
    examples: [
      {
        file: 'ring',
        title: 'As a ring',
        note: '`total` says what is counted. Each `tone` is the color of its state, always with its name.',
      },
    ],
    accessibility: [
      'Screen readers get the list, and nothing of the drawing: it says the same thing.',
      'Two grays next to each other are close. The order of the list is the one of the drawing.',
      '`color` is for parts that matter as much as each other, like teams. Never next to a `tone`.',
    ],
    related: ['bar-chart', 'stats-progress', 'identity'],
  },

  sparkline: {
    about: [
      'A line without an axis or a number, as small as a word. It says one thing: where the number next to it comes from. Each one has its own scale: two of them are not compared.',
    ],
    use: ['On a row of a list or of a table.', 'Next to a number that has a past.'],
    instead: [
      ['A value to read on the line', 'line-chart'],
      ['A share out of a total, on each row', 'stats-progress'],
    ],
    accessibility: [
      'Screen readers get its `label`, then the first number and the last one.',
      'Always next to its number: the line alone says neither how much nor since when. `label` can say it.',
      '`tone` says that going up is good or bad. Without a word next to it, leave it out.',
    ],
    related: ['line-chart', 'box-list', 'stats-progress'],
  },

  'window-bar': {
    about: [
      'The top of a desktop window, in place of the bar of the system: the logo, one tab per open project, and the settings on the right. Dragging it moves the window.',
      'A tab says nothing when all is well. It turns while something runs, and shows an error when it failed.',
      'When the tabs do not fit, their row scrolls and the current one stays in sight.',
    ],
    use: ['A Tauri app without the bar of the system, where several projects can be open.'],
    instead: [
      ['A web app', 'app-bar'],
      ['The pages of a project, with `compact`', 'app-bar'],
    ],
    examples: [
      {
        file: 'states',
        title: 'Open, close, no project',
        note: 'With a `value` of `null`, the plus tab is the current one, with its text: the Launch goes below. Open blog, which failed: its tab turns for a moment, then has nothing to say.',
      },
    ],
    keys: [[['Tab'], 'Goes from a tab to its close button, then to the next tab.'], PRESS],
    accessibility: [
      'The first Tab shows "Skip to the content", as in AppBar.',
      'The state of a tab is read with its name.',
      'A middle click closes a tab, when `onClose` is given.',
      'When the tab that has the focus closes, the next one takes it, or the plus button when none is left.',
      '`lights` leaves room for the three buttons of macOS.',
      'The package does not depend on Tauri: the bar only carries `data-tauri-drag-region`.',
    ],
    related: ['launch', 'app-bar', 'another-logo'],
  },

  launch: {
    about: [
      'The first screen of a desktop app: its name, one sentence, one button, and the recent projects laid on an orbit. The same screen then says that a project is opening, or that it failed.',
      'It stays dark in both themes.',
    ],
    use: ['No project is open.', 'A project is opening, or a folder is held over the window.'],
    instead: [
      ['A list without items', 'empty-state'],
      ['A failure in a page', 'notice'],
    ],
    examples: [
      {
        file: 'states',
        title: 'Its states',
        note: 'The moon travels while waiting, and stops when it fails. A failure comes with a way out.',
      },
    ],
    accessibility: [
      'The orbit is a decoration, and only answers the pointer: list the recent projects below as well, with links.',
      '`title` is the `<h1>` of the screen.',
      'The screen stays and its words change: they are read with `busy`, and right away with `tone="danger"`. When its buttons leave meanwhile, with nothing in their place, the focus goes back to where it was.',
      'The moon stops moving with `prefers-reduced-motion`.',
    ],
    related: ['window-bar', 'empty-state', 'button'],
  },

  board: {
    about: [
      'One column per step, from left to right, with its number of cards. A card shows its number, its title, who is on it and what blocks it: each one only when it is given.',
      'A card is dragged, moved with the arrow keys, or sent to a column from its Move menu. The app holds the cards: `onMove` says where one goes, and the app changes its `column`. Without `onMove`, nothing moves.',
    ],
    use: ['Tickets, orders, candidates: items that go through the same steps.'],
    instead: [
      ['Items without steps', 'box-list'],
      ['One list to put in order', 'sortable-list'],
      ['Items attached to each other', 'tree'],
    ],
    keys: [
      [['←', '→'], 'Moves the card to the previous or the next column. The focus follows.'],
      [['Tab'], 'Goes from a card to its Move menu, then to the next card.'],
      [['Enter', 'Space'], 'Selects the card, or opens its menu.'],
    ],
    accessibility: [
      'Each column is a named part, with its number of cards.',
      'The Move menu is for a finger, and for whoever cannot drag. A mouse sees it on the card it is on.',
      'Once the app has moved the card, it is said out loud, "Moved to Done", and the focus follows. On a narrow screen, the board scrolls to it.',
      'A card that someone else moves keeps the focus too, and the page stays where the reader is.',
      'Confirm a move with a Toast and its "Undo": it is easy to drop a card in the wrong place.',
      'The order inside a column is the one of `cards`: it does not change by dragging. For one list to put in order, take a SortableList.',
    ],
    related: ['drawer', 'toast', 'tree'],
  },

  tree: {
    about: [
      'Objects attached to each other, one level per column: branches, folders, a family. Hovering one lights up where it comes from and what depends on it.',
      'It places the nodes itself: each one only gives its parent and its column, further right. A node whose parent is not there starts a tree of its own.',
    ],
    use: ['A few dozen objects whose links matter more than their order.'],
    instead: [
      ['Objects without links', 'box-list'],
      ['Steps rather than levels', 'board'],
    ],
    examples: [
      {
        file: 'filter',
        title: 'Zoom and filter',
        note: '`dim` fades what is outside the filter without moving the rest: the eye keeps its place.',
      },
    ],
    keys: [
      [['Tab'], 'Goes from one node to the next, column by column.'],
      [['Enter', 'Space'], 'Selects the node, or lets it go.'],
    ],
    accessibility: [
      'Each kind has its shape, never its color.',
      'What a line shows is read with the name: "feat/checkout, attached to main".',
      'Goes in a Box `screen` and `flush`, and scrolls on its own when it is wider. The node that gets the focus is shown whole.',
    ],
    related: ['drawer', 'filters', 'board', 'icon'],
  },

  'code-block': {
    about: [
      'A code, in a type where every letter has the same width, with the color of each kind of word: `code-keyword`, `code-string`, `code-name`, `code-property`. Its button copies it as it was given, without the empty lines around it.',
      'The colors come from the name of the file in `title`. With another title, or without one, `language` says it: `css`, `html`, `json`, `shell`, `typescript`, which reads JavaScript and JSX too, or `text` for no color at all. A file in another language stays plain.',
      'It comes from `@industrieh/ui-react/docs`: an app that shows no code does not load what colors it.',
    ],
    use: [
      'A piece of code in a guide, with the name of the file it goes in.',
      'A command to run, with `language="shell"`.',
      'A tree of files, or what a command prints, with `language="text"`.',
    ],
    instead: [
      ['A key to press', 'status-tag'],
      ['A text that the reader changes', 'field'],
      ['What the code gives, next to it', 'preview'],
    ],
    examples: [
      {
        file: 'command',
        title: 'A command, with a choice',
        note: '`title` takes a Segmented as well as a name. `label` then says what is copied: "Copy the install command".',
      },
      {
        file: 'plain',
        title: 'Without a title',
        note: 'The button goes next to the first line. `copy={false}` takes it away, for what nobody would paste.',
      },
      {
        file: 'box',
        title: 'In a box',
        note: '`bare` drops the outline and the round corners: the Box has them already.',
      },
    ],
    keys: [
      [['Tab'], 'Goes to the button, then to the code when a line is longer than the block.'],
      [['←', '→'], 'Moves along a long line, once the code has the focus.'],
      [['Enter', 'Space'], 'Copies, on the button.'],
    ],
    accessibility: [
      'The button says what it copies, "Copy deploy.ts": there are often several blocks on a page.',
      '"Copied" is read by screen readers, and shown for two seconds, or until the code is another one.',
      'A long line scrolls in its block, and never makes the page wider. A command goes to the next line, between two words.',
      'A browser only gives the clipboard to a page in HTTPS, or on your own computer. Elsewhere the button does nothing: the text can still be selected.',
    ],
    related: ['preview', 'prose', 'callout', 'props-table', 'segmented'],
  },

  callout: {
    about: [
      'What a paragraph should not carry: a detail, a shortcut, a trap. The eye finds it while going down the page, and can skip it.',
      'Three tones. `info`, gray, for a note or a tip: a tip is not green, which says that something is done. `warn` for a trap, `danger` for what breaks or cannot be undone.',
      'It comes from `@industrieh/ui-react/docs`.',
    ],
    use: [
      'In a guide, the mistake that everyone makes at this step.',
      'A way out for who is on the wrong page.',
      'Two or three per page. When everything stands out, nothing does.',
    ],
    instead: [
      ['Something that is happening in the app', 'notice'],
      ['The result of an action', 'toast'],
      ['Help to fill in a field: its `hint`', 'field'],
    ],
    examples: [
      {
        file: 'content',
        title: 'A sentence, or more',
        note: 'Without a `title`, the text says it all. Bare tags have their look there, as in a Prose: a few paragraphs, a list, a code.',
      },
    ],
    accessibility: [
      'It is a note of the page, read in its place. Nothing announces it: it was there from the start.',
      'The icon is read before the title: "Note", "Warning" or "Danger". The color never says it alone.',
      'The `title` is not a title of the page: a screen reader does not list it. What deserves an anchor deserves a real one.',
    ],
    related: ['notice', 'prose', 'code-block', 'link'],
  },

  prose: {
    about: [
      'A page of docs or a guide: titles, paragraphs, lists, quotes, small tables, in lines short enough to be followed. It styles the bare tags that it holds, so what Markdown gives goes in as it is. A component keeps its own look there.',
      '**Heading** is a title that is also the link to its place: a `#` says so next to it. **Code** is a word of code in a sentence. A bare `<h2>` and a bare `<code>` look the same: use these two for the link, and for a short code that a line never cuts.',
      'They come from `@industrieh/ui-react/docs`. With MDX, give Heading for `<h2>` and `<h3>`, Code for `<code>` and CodeBlock for `<pre>`. For a text that comes as HTML, put the class `ih-prose` on the element that gets it.',
    ],
    use: [
      'A page to read from the top to the bottom.',
      'A help page in an app, in a Page without a `title`: the `<h1>` of the text is the one of the page.',
    ],
    instead: [
      ['A screen of an app', 'page'],
      ['A note next to a text', 'callout'],
    ],
    examples: [
      {
        file: 'beside',
        title: 'With its table of contents',
        note: '`aside` goes on the right of the text when there is room, and above it otherwise.',
      },
      {
        file: 'markdown',
        title: 'From Markdown',
        note: 'Only bare tags. A bare table is for a few short words: put more in a Table, in a Box.',
      },
    ],
    keys: [[['Tab'], 'Goes to each Heading, which is a link, and to the links of the text.']],
    accessibility: [
      'The text has one `<h1>`, then its levels follow each other: that is how a screen reader goes through it.',
      'The `id` of a Heading is its address. Keep it when the words change: links lead there.',
      'When the router of the app keeps its own addresses after the `#`, `hrefOf` gives the ones of the parts.',
      'A link to a part of the page brings the focus to its title: Tab goes on from there.',
    ],
    related: ['table-of-contents', 'steps', 'pager', 'code-block', 'callout', 'page'],
  },

  'table-of-contents': {
    about: [
      'The titles of a long page, each one a link to its place. The one being read is marked as the page scrolls.',
      'In a column it is a list, which stays in sight. In a wider place, above the text or on a phone, it is a box to open, which closes once the reader has chosen. Its own width decides: more than 280px, and it is a box.',
      'It comes from `@industrieh/ui-react/docs`.',
    ],
    use: [
      'In the `aside` of a Prose, which gives it its place and its addresses.',
      'A page of more than three parts. A shorter one is read at a glance.',
    ],
    instead: [
      ['The pages of the settings, or of a guide', 'side-nav'],
      ['Contents of which one is shown', 'tabs'],
    ],
    keys: [
      [['Tab'], 'Goes from one part to the next.'],
      [['Enter'], 'Goes to the part: the next Tab goes on from its title.'],
      [['Enter', 'Space'], 'On its box, opens or closes it.'],
    ],
    accessibility: [
      'It is a navigation named "On this page", or by `label`, and the part being read says so.',
      'Each `id` is the one of a title of the page. A part whose title is not there is never the current one.',
      'Near the end of the page, where nothing scrolls any more, the last parts still get their turn.',
    ],
    related: ['prose', 'pager', 'side-nav'],
  },

  'props-table': {
    about: [
      'What a component, a function or an object is made of: the name, the type, what it is when it is left out, and what it does. This site uses it for its own props.',
      'It draws its own box. In a narrow place, the cells of a row are stacked: nothing scrolls sideways.',
      'It comes from `@industrieh/ui-react/docs`.',
    ],
    use: [
      'Under the title of what it describes.',
      'With `required` on what has to be given. The rest can be left out: no need to say it on every row.',
    ],
    instead: [
      ['Values to compare: a Table', 'box-list'],
      ['One setting that the reader changes', 'side-nav'],
    ],
    examples: [
      {
        file: 'fields',
        title: 'Without default values',
        note: 'When no row has a `default`, there is no column for them. A `type` that has a page of its own is a link.',
      },
    ],
    accessibility: [
      'It is a table named by `label`: "Options of deploy". Each row starts with its name.',
      'Stacked, the titles of the columns are gone: the order says it, and "Default" is written before its value.',
    ],
    related: ['prose', 'code-block', 'box-list'],
  },

  steps: {
    about: [
      'A guide to follow with the hands: each **Step** has its number, a title that says what to do, then how. The numbers come by themselves, so that one more step in the middle moves the others along.',
      'What a Step holds is a text to read, like in a Prose: bare tags have their look there, and so does what Markdown gives.',
      'They come from `@industrieh/ui-react/docs`.',
    ],
    use: [
      'An installation, a first project: three to six steps, that only work in this order.',
      'Steps that hold a code or a picture.',
    ],
    instead: [
      ['One short sentence per step: a bare `<ol>`', 'prose'],
      ['Where the reader is in a task of the app', 'step-nav'],
      ['Where something stands, day by day', 'timeline'],
      ['A number to raise or to lower', 'slider-stepper'],
    ],
    examples: [
      {
        file: 'links',
        title: 'With a link to each one',
        note: 'With an `id`, the title is a link to its place, like a Heading, and can go in a TableOfContents.',
      },
    ],
    accessibility: [
      'It is a list: a screen reader says how many steps there are, then the number of each one.',
      'Each title is a real one, of `level` 3 by default: `level={2}` when nothing but the `<h1>` is above. It looks the same.',
      'The title starts with a verb: "Import the styles", not "Styles".',
    ],
    related: ['prose', 'code-block', 'table-of-contents'],
  },

  preview: {
    about: [
      'What a reader is about to write, already running, and its code: the two are read together, in one frame. The code is a CodeBlock, with its button to copy it.',
      'With `tabs`, the code has a tab of its own. The pages of this site use it that way.',
      'It comes from `@industrieh/ui-react/docs`.',
    ],
    use: [
      'A component, a drawing, a chart, next to the few lines that give it.',
      'With `tabs`, a code of more than ten lines.',
    ],
    instead: [
      ['A code with nothing to show', 'code-block'],
      ['A part of a screen', 'box-list'],
    ],
    examples: [
      {
        file: 'tabs',
        title: 'The code in a tab',
        note: 'For a long code, which would push the rest of the page away.',
      },
      {
        file: 'picture',
        title: 'A picture, without its code',
        note: '`flush` takes the space around it away: it goes to the edges of the frame.',
      },
    ],
    keys: [
      [['Tab'], 'Goes through what is shown, then to the button of the code.'],
      [['←', '→'], 'With `tabs`, goes from one tab to the other.'],
    ],
    accessibility: [
      'It is a figure named by `label`: say what is shown, not "Example".',
      'A drawing needs a name of its own, as an image does. `label` does not replace it.',
      'Take the code from the file that runs, and the two never differ: with Vite, `import code from "./deploy.tsx?raw"`.',
    ],
    related: ['code-block', 'prose', 'tabs'],
  },

  pager: {
    about: [
      'At the end of a page to read, where the reader looks for what comes next. The page before is on the left, the page after on the right, each one by its title.',
      'The app knows the order of its pages, and gives the two around this one. The first page has no `previous`, the last one no `next`.',
      'It comes from `@industrieh/ui-react/docs`.',
    ],
    use: ['The pages of a guide, read one after the other.', 'At the end of a Prose, once.'],
    instead: [
      ['The parts of the page itself', 'table-of-contents'],
      ['The main pages of the app', 'app-bar'],
    ],
    examples: [
      {
        file: 'first',
        title: 'On the first page',
        note: 'The next one stays on the right.',
      },
    ],
    keys: [
      [['Tab'], 'Goes to the page before, then to the page after.'],
      [['Enter'], 'Opens it.'],
    ],
    accessibility: [
      'It is a navigation named "Previous and next pages", or by `label`.',
      'A screen reader hears which one it is after the title: "Deploy a site, next page". The arrow says it to everyone else.',
      'With a client router, given to UiProvider, the page opens without loading everything again.',
    ],
    related: ['prose', 'table-of-contents', 'button', 'ui-provider'],
  },

  logo: {
    about: [
      'The visor skull and its red eye. Its ink follows the theme, its eye does not.',
      'AppBar and WindowBar already show it: it is rarely used alone.',
    ],
    use: ['A sign-in page, an about window.'],
    instead: [['An app that is not from Industrieh', 'another-logo']],
    accessibility: [
      'Alone, it reads `label`. With `name`, the name is enough and the drawing is silent.',
      'It is not under the MIT license: it belongs to Industrieh.',
    ],
    related: ['another-logo', 'app-bar', 'icon'],
  },

  'another-logo': {
    about: [
      'The skull is not free to use: any other app gives its own logo to AppBar and WindowBar, with `logo`. An `<svg>` or an `<img>`, resized to the height of the skull with its proportions.',
      '`fill="currentColor"` makes an `<svg>` follow the theme. `logo={null}` shows no logo at all.',
    ],
    use: ['An app that is not from Industrieh.'],
    accessibility: [
      'In AppBar, `name` is next to it: give the logo `alt=""` or `aria-hidden`.',
      'WindowBar has no name: describe the logo with `alt` or `aria-label`.',
    ],
    related: ['app-bar', 'window-bar', 'logo'],
  },

  icon: {
    about: [
      'The icons of the set, drawn on a 16px grid with a 1.5 stroke. They take the color of the text around them.',
      'Five of them, `shape-…`, are not decorations: each one tells a kind of object, the same one everywhere in an app. Every icon is in the foundations.',
    ],
    use: [
      'Next to a word, to find it faster. In a paragraph or a link, it stays in the line.',
      'A shape in a tree or on a card, to tell the kind.',
    ],
    instead: [['A state', 'status-tag']],
    accessibility: [
      'Next to a text it is silent. Alone it needs a `label`.',
      'In a Button, a Field or a Menu, give the name of the icon to the `icon` prop.',
    ],
    related: ['button', 'status-tag', 'logo'],
  },
}
