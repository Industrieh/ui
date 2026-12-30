/**
 * The pages of the components, by family, in the order of the site. What a page says is in `docs.ts`,
 * its drawing in `site/pictos.tsx` and its examples in `examples/`: TypeScript or a test complains
 * about a page that lacks one of them.
 *
 * Only data here: the scripts and the tests read it too, without the site.
 */

interface Listing {
  /** Its address, and the name of its examples. */
  id: string
  name: string
  /** When to use it. */
  use: string
  /** The files in `components/`, in `ui-react` or `ui-charts`, whose props it lists. One page per file. */
  files: readonly string[]
  /** Only in `@industrieh/ui-react/desktop`. */
  desktop?: boolean
  /** On a phone, it touches the edges of the screen: a bar, a whole page. */
  edges?: boolean
}

const FAMILIES = [
  {
    title: 'Actions',
    entries: [
      {
        id: 'button',
        name: 'Button',
        use: 'Starts with a verb. One primary per screen, never green.',
        files: ['button'],
      },
      {
        id: 'link',
        name: 'Link',
        use: 'In a text, leads to another page. Its words say where.',
        files: ['link'],
      },
      {
        id: 'tooltip',
        name: 'Tooltip',
        use: 'What a button without text does, and its key. Never important information.',
        files: ['tooltip'],
      },
      {
        id: 'explain',
        name: 'Explain',
        use: 'A sentence or two about a word or a number, that open with a press.',
        files: ['explain'],
      },
      { id: 'menu', name: 'Menu', use: 'The secondary actions of an item.', files: ['menu'] },
      {
        id: 'segmented',
        name: 'Segmented',
        use: 'Two to four short choices, one of them always on.',
        files: ['segmented'],
      },
      {
        id: 'filters',
        name: 'Filters',
        use: 'Sums up states and lets you choose one.',
        files: ['filters'],
      },
    ],
  },
  {
    title: 'Fields',
    entries: [
      {
        id: 'field',
        name: 'Field',
        use: 'A text to type. The error replaces the hint and says how to fix it.',
        files: ['field'],
      },
      {
        id: 'select',
        name: 'Select',
        use: 'A choice in a short list. The icon tells the kind or the state.',
        files: ['select'],
      },
      {
        id: 'combobox',
        name: 'Combobox',
        use: 'A choice in a long list, by typing a part of its name.',
        files: ['combobox'],
      },
      {
        id: 'date-field',
        name: 'DateField',
        use: 'A date, typed or picked in a calendar.',
        files: ['date-field'],
      },
      {
        id: 'radio-group',
        name: 'RadioGroup',
        use: 'One choice in a list, where each one needs more than a word.',
        files: ['radio-group'],
      },
      {
        id: 'checkbox-switch',
        name: 'Checkbox and Switch',
        use: 'Checkbox to select, Switch for a setting that applies right away.',
        files: ['checkbox', 'switch'],
      },
      {
        id: 'slider-stepper',
        name: 'Slider and Stepper',
        use: 'Slider for a continuous setting, Stepper to move step by step.',
        files: ['slider', 'stepper'],
      },
    ],
  },
  {
    title: 'Messages',
    entries: [
      {
        id: 'status-tag',
        name: 'Status and Tag',
        use: 'A state in one or two words. Color never comes alone.',
        files: ['status', 'tag', 'counter', 'kbd', 'avatar'],
      },
      {
        id: 'tier',
        name: 'Tier',
        use: 'A level among a few, like C, B, A, S, on every row of a list.',
        files: ['tier'],
      },
      {
        id: 'identity',
        name: 'Identity',
        use: 'Who something belongs to: a side, a team, an organization.',
        files: ['identity'],
      },
      {
        id: 'notice',
        name: 'Notice',
        use: 'In the page: what is happening, then what to do. One per screen.',
        files: ['notice'],
      },
      {
        id: 'toast',
        name: 'Toast',
        use: 'Confirms an action and lets you undo it.',
        files: ['toast'],
      },
      {
        id: 'dialog',
        name: 'Dialog',
        use: 'A permanent deletion, or a form of one to three fields.',
        files: ['dialog'],
      },
      {
        id: 'save-bar',
        name: 'SaveBar',
        use: 'Appears on the first change in a settings page.',
        files: ['save-bar'],
      },
      {
        id: 'empty-state',
        name: 'EmptyState',
        use: 'Says there is nothing, then the first thing to do.',
        files: ['empty-state'],
      },
    ],
  },
  {
    title: 'Boxes and lists',
    entries: [
      {
        id: 'box-list',
        name: 'Box and List',
        use: 'A thin line, a header, some content. Never a box inside a box.',
        files: ['box', 'list', 'table', 'section', 'health-bars'],
      },
      {
        id: 'stats-progress',
        name: 'Stats and Progress',
        use: 'Two to eight numbers of the same kind. The bar always comes with a number.',
        files: ['stats', 'progress'],
      },
      {
        id: 'sortable-list',
        name: 'SortableList',
        use: 'Two to ten rows to put in order: by dragging, with buttons or with the arrow keys.',
        files: ['sortable-list'],
      },
      {
        id: 'tabs',
        name: 'Tabs and SubNav',
        use: 'Contents of the same level, one visible at a time. SubNav when each has its address.',
        files: ['tabs', 'sub-nav'],
      },
      {
        id: 'accordion',
        name: 'Accordion',
        use: 'A list where one row opens at a time.',
        files: ['accordion'],
      },
      {
        id: 'drawer',
        name: 'Drawer',
        use: 'The details of an item, on the right, without leaving the page.',
        files: ['drawer'],
      },
    ],
  },
  {
    title: 'Page',
    entries: [
      {
        id: 'app-bar',
        name: 'AppBar',
        use: 'The header, the same in every app: logo, name, pages, actions.',
        files: ['app-bar'],
        edges: true,
      },
      {
        id: 'tab-bar',
        name: 'TabBar',
        use: 'Three to five pages of an app at the bottom of a phone, under the thumb.',
        files: ['tab-bar'],
        edges: true,
      },
      {
        id: 'page',
        name: 'Page',
        use: 'The body of a screen: its width, its title, its main action.',
        files: ['page'],
        edges: true,
      },
      {
        id: 'screen-bar',
        name: 'ScreenBar',
        use: 'The top of a screen that takes the whole window: the way out, its title.',
        files: ['screen-bar'],
        edges: true,
      },
      {
        id: 'action-bar',
        name: 'ActionBar',
        use: 'The bottom of a screen that takes the whole window: what is done, what to do next.',
        files: ['action-bar'],
        edges: true,
      },
      {
        id: 'step-nav',
        name: 'StepNav',
        use: 'The steps of a task: the ones that are done, the current one, what is left.',
        files: ['step-nav'],
      },
      {
        id: 'side-nav',
        name: 'SideNav and Setting',
        use: 'The pages of the settings or of a guide, then one row per setting.',
        files: ['side-nav', 'setting'],
      },
      {
        id: 'command-palette',
        name: 'CommandPalette',
        use: 'Any page or action, by typing a part of its name. Ctrl K opens it.',
        files: ['command-palette'],
      },
      {
        id: 'theme-switch',
        name: 'ThemeSwitch',
        use: 'Dark or light, for the whole page, kept for the next visit.',
        files: ['theme-switch'],
      },
      {
        id: 'footer',
        name: 'Footer',
        use: 'The end of every page of a site: its license, a few links.',
        files: ['footer'],
        edges: true,
      },
      {
        id: 'ui-provider',
        name: 'UiProvider',
        use: 'Around the app, once: its language, and its router.',
        files: ['ui-provider'],
      },
    ],
  },
  {
    title: 'Instruments',
    entries: [
      {
        id: 'horizon-figure',
        name: 'Horizon and Figure',
        use: 'Three to nine values over time. One per screen, in a Box screen.',
        files: ['horizon', 'figure'],
      },
      {
        id: 'timeline',
        name: 'Timeline',
        use: 'A period laid on the horizon: done, in progress, to come.',
        files: ['timeline'],
      },
      { id: 'dial', name: 'Dial', use: 'The important setting of a screen.', files: ['dial'] },
    ],
  },
  {
    title: 'Charts',
    entries: [
      {
        id: 'bar-chart',
        name: 'BarChart',
        use: 'Numbers to compare: the strong bar is the one that is read.',
        files: ['bar-chart'],
      },
      {
        id: 'line-chart',
        name: 'LineChart',
        use: 'What changes over time, over a week or fifty thousand measures.',
        files: ['line-chart'],
      },
      {
        id: 'live-chart',
        name: 'LiveChart',
        use: 'A measure that keeps coming, for as long as it is looked at.',
        files: ['live-chart'],
      },
      {
        id: 'parts-chart',
        name: 'PartsChart',
        use: 'One whole in two to six parts, as a bar or a ring.',
        files: ['parts-chart'],
      },
      {
        id: 'sparkline',
        name: 'Sparkline',
        use: 'Where a number comes from, in the space of a word.',
        files: ['sparkline'],
      },
    ],
  },
  {
    title: 'Desktop',
    entries: [
      {
        id: 'window-bar',
        name: 'WindowBar',
        use: 'The bar of a Tauri window: one tab per project.',
        files: ['window-bar'],
        desktop: true,
      },
      {
        id: 'launch',
        name: 'Launch',
        use: 'The launch screen of an app.',
        files: ['launch'],
        desktop: true,
      },
      {
        id: 'board',
        name: 'Board',
        use: 'Cards sorted by step, moved by dragging, with the keyboard or from a menu.',
        files: ['board'],
      },
      { id: 'tree', name: 'Tree', use: 'Objects attached to each other.', files: ['tree'] },
    ],
  },
  {
    title: 'Docs',
    entries: [
      {
        id: 'code-block',
        name: 'CodeBlock',
        use: 'A code to read and to copy, under the name of its file.',
        files: ['code-block'],
      },
      {
        id: 'callout',
        name: 'Callout',
        use: 'Next to a text to read: a note, or a trap. Two or three per page.',
        files: ['callout'],
      },
      {
        id: 'prose',
        name: 'Prose',
        use: 'A text to read, written in bare tags or in Markdown.',
        files: ['prose', 'code'],
      },
      {
        id: 'table-of-contents',
        name: 'TableOfContents',
        use: 'The parts of a page to read, and the one being read.',
        files: ['table-of-contents'],
      },
      {
        id: 'props-table',
        name: 'PropsTable',
        use: 'The props of a component, the options of a function, the fields of an object.',
        files: ['props-table'],
      },
      {
        id: 'steps',
        name: 'Steps',
        use: 'What to do, in order, one numbered step at a time.',
        files: ['steps'],
      },
      {
        id: 'preview',
        name: 'Preview',
        use: 'Something that runs in the page, and the code that gives it.',
        files: ['preview'],
      },
      {
        id: 'pager',
        name: 'Pager',
        use: 'The way to the page before and to the page after.',
        files: ['pager'],
      },
    ],
  },
  {
    title: 'Logo and icons',
    entries: [
      {
        id: 'logo',
        name: 'Logo',
        use: 'The visor skull, next to the name of the app.',
        files: ['logo'],
      },
      {
        id: 'another-logo',
        name: 'Another logo',
        use: 'AppBar and WindowBar take the logo of any app. It gets the height of the skull.',
        files: [],
      },
      {
        id: 'icon',
        name: 'Icon',
        use: 'A 16px grid, with a 1.5 stroke. Solid shapes tell the kind of an object.',
        files: ['icon'],
      },
    ],
  },
] as const satisfies readonly { title: string; entries: readonly Listing[] }[]

/** `button`, `date-field`: only the ids of the list above. */
export type PageId = (typeof FAMILIES)[number]['entries'][number]['id']

/** One page of the components, as it is listed. */
export interface Listed extends Listing {
  id: PageId
}

export const CATALOG: readonly { title: string; entries: readonly Listed[] }[] = FAMILIES
