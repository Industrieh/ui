import api from 'virtual:api'

// Not exported by the package: there, `CommandPalette` is what uses it.
import { search } from '../../../../packages/ui-react/src/lib/search'
import { entries, type Entry } from '../entries'

/** The components on a page: the one of Status has Kbd too. */
export const componentsOf = ({ files }: Entry): string[] =>
  api.filter(({ file }) => files.includes(file)).map(({ name }) => name)

const ITEMS = entries.map((entry) => ({
  label: entry.name,
  detail: entry.use,
  keywords: componentsOf(entry),
}))

/** The pages of the components that answer a text, as in the search of the bar. */
export const findPages = (text: string): Set<Entry | undefined> =>
  new Set(search(ITEMS, text).map(({ id }) => entries[id]))
