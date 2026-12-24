/** The pages of the site: what they say, and the source of their examples. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { CATALOG, type Listed } from '../../src/catalog'
import { type Doc, docs } from '../../src/docs'
import { WEB } from './paths'

export const EXAMPLES: string = join(WEB, 'src/examples')

export interface PageExample {
  /** `button.busy.tsx` */
  file: string
  code: string
  title: string
  note: string
}

export interface Page extends Listed {
  /** Its family. */
  group: string
  doc: Doc
  main: PageExample
  more: PageExample[]
}

const example = (file: string, title: string, note = ''): PageExample => ({
  file,
  code: readFileSync(join(EXAMPLES, file), 'utf8'),
  title,
  note,
})

export const readPages = (): Page[] =>
  CATALOG.flatMap(({ title: group, entries }) =>
    entries.map((listed) => {
      const { id, name } = listed
      const doc = docs[id]
      const more = (doc.examples ?? []).map(({ file, title, note }) =>
        example(`${id}.${file}.tsx`, title, note),
      )
      return { ...listed, group, doc, main: example(`${id}.tsx`, name), more }
    }),
  )
