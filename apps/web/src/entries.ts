import type { ComponentType } from 'react'

import { CATALOG, type Listed } from './catalog'
import { type Doc, docs } from './docs'

/** An example that runs, and its source, shown as is. */
export interface Example {
  /** `button.busy` */
  name: string
  /** `button.busy.tsx` */
  file: string
  Live: ComponentType
  code: string
}

/** One page of the components: how it is listed, what it says, and its examples. */
export interface Entry extends Listed {
  doc: Doc
  main: Example
  more: (Example & { title: string; note: string })[]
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

/** An example by its name: `button.busy`. */
export function findExample(name: string): Example | undefined {
  const file = `${name}.tsx`
  const Live = modules[`./examples/${file}`]
  const code = sources[`./examples/${file}`]
  return Live && code !== undefined ? { name, file, Live, code } : undefined
}

function example(name: string): Example {
  const found = findExample(name)
  if (!found) throw new Error(`No example in examples/${name}.tsx`)
  return found
}

function complete(listed: Listed): Entry {
  const { id } = listed
  const doc = docs[id]
  const more = (doc.examples ?? []).map(({ file, title, note }) => ({
    ...example(`${id}.${file}`),
    title,
    note,
  }))
  return { ...listed, doc, main: example(id), more }
}

export const groups: Group[] = CATALOG.map(({ title, entries: listed }) => ({
  title,
  entries: listed.map(complete),
}))

export const entries: Entry[] = groups.flatMap((group) => group.entries)
