import type { ComponentType } from 'react'

import { type Doc, docs } from './docs'

/** An example that runs, and its source, shown as is. */
export interface Example {
  /** `button.tsx` */
  file: string
  /** `button` */
  name: string
  Live: ComponentType
  code: string
}

/** One page of the components: its examples, what it says, and the components it describes. */
export interface Entry {
  id: string
  name: string
  /** When to use it. */
  use: string
  /** The files in `packages/ui-react/src/components/` whose props it lists. One page per file. */
  files: string[]
  /** Only in `@industrieh/ui-react/desktop`. */
  desktop?: boolean
  /** On a phone, it touches the edges of the screen: a bar, a whole page. */
  edges?: boolean
  main: Example
  more: (Example & { title: string; note: string })[]
  doc: Doc
}

export interface Group {
  title: string
  entries: Entry[]
}

// One file per example in `examples/`: what is shown is what runs.
const modules = import.meta.glob<ComponentType>('./examples/*.tsx', {
  eager: true,
  import: 'default',
})
const sources = import.meta.glob<string>('./examples/*.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
})

type Meta = Omit<Entry, 'main' | 'more' | 'doc'>

/** An example by the name of its file: `button.busy`. */
export const findExample = (name: string): Example | undefined => {
  const path = `./examples/${name}.tsx`
  const Live = modules[path]
  const code = sources[path]
  return Live && code !== undefined ? { file: `${name}.tsx`, name, Live, code } : undefined
}

const example = (name: string): Example => {
  const found = findExample(name)
  if (!found) throw new Error(`No example in examples/${name}.tsx`)
  return found
}

const entry = (meta: Meta): Entry => {
  const doc = docs[meta.id]
  if (!doc) throw new Error(`Nothing about ${meta.id} in docs.ts`)
  const more = (doc.examples ?? []).map(({ file, title, note }) => ({
    ...example(`${meta.id}.${file}`),
    title,
    note,
  }))
  return { ...meta, doc, main: example(meta.id), more }
}

const GROUPS: { title: string; entries: Meta[] }[] = [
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
        id: 'tooltip',
        name: 'Tooltip',
        use: 'The name of a button without text, and its key. Never important information.',
        files: ['tooltip'],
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
        use: 'Sums up states and lets you highlight one.',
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
        use: 'A choice in a long list, by typing the first letters.',
        files: ['combobox'],
      },
      {
        id: 'date-field',
        name: 'DateField',
        use: 'A date, typed or picked in a calendar.',
        files: ['date-field'],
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
      { id: 'dialog', name: 'Dialog', use: 'Only for a permanent deletion.', files: ['dialog'] },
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
        files: ['box', 'list', 'section', 'health-bars'],
      },
      {
        id: 'stats-progress',
        name: 'Stats and Progress',
        use: 'Two to six numbers of the same kind. The bar always comes with a number.',
        files: ['stats', 'progress'],
      },
      {
        id: 'tabs',
        name: 'Tabs',
        use: 'Contents of the same level, one visible at a time.',
        files: ['tabs'],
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
        id: 'page',
        name: 'Page',
        use: 'The body of a screen: its width, its title, its main action.',
        files: ['page'],
        edges: true,
      },
      {
        id: 'side-nav',
        name: 'SideNav and Setting',
        use: 'A settings page: its table of contents, then one row per setting.',
        files: ['side-nav', 'setting'],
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
]

export const groups: Group[] = GROUPS.map((g) => ({ ...g, entries: g.entries.map(entry) }))

export const entries: Entry[] = groups.flatMap((g) => g.entries)
