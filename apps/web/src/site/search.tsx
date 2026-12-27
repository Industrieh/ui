import { type CommandItem, CommandPalette } from '@industrieh/ui-react'
import api from 'virtual:api'

import { entries, type Entry, groups } from '../entries'
import { componentsOf } from './find'
import { goTo } from './navigation'
import { FOUNDATIONS, PAGES, REFERENCE, START } from './pages'
import { href, type Route } from './route'

/** Everything the site has to read, in one field. */
export function Search() {
  return <CommandPalette label="Search the docs" className="w-56" items={ITEMS} />
}

/** Only found by typing: the list starts with the pages. */
const part = (label: string, detail: string, route: Route & { section: string }): CommandItem => ({
  label,
  detail,
  group: 'In a page',
  searchOnly: true,
  href: href(route),
  // To the part of the address already: the site would see no change.
  onSelect: () => {
    if (location.hash === href(route))
      setTimeout(() => goTo(document.getElementById(route.section)))
  },
})

const partsOf = (page: 'start' | 'foundations', titles: Record<string, string>): CommandItem[] =>
  Object.entries(titles).map(([section, title]) => part(title, PAGES[page], { page, section }))

/** Its examples, by what they show, then its props, by their names. */
function insideOf({ id, name, more, files, doc }: Entry): CommandItem[] {
  const at = (section: keyof typeof REFERENCE) => ({ page: 'components' as const, id, section })
  const props = api.filter(({ file }) => files.includes(file)).flatMap((one) => one.props)
  return [
    ...more.map(({ title }) => part(title, `${name}, example`, at('examples'))),
    ...(props.length > 0
      ? [{ ...part(REFERENCE.props, name, at('props')), keywords: props.map((prop) => prop.name) }]
      : []),
    ...(doc.keys ? [part(REFERENCE.keyboard, name, at('keyboard'))] : []),
  ]
}

const ITEMS: CommandItem[] = [
  ...(Object.keys(PAGES) as Route['page'][]).map((page) => ({
    label: PAGES[page],
    group: 'Pages',
    href: href({ page }),
  })),
  ...groups.flatMap(({ title, entries: pages }) =>
    pages.map((page) => ({
      label: page.name,
      detail: page.use,
      group: title,
      keywords: componentsOf(page),
      href: href({ page: 'components', id: page.id }),
    })),
  ),
  ...partsOf('start', START),
  ...partsOf('foundations', FOUNDATIONS),
  ...entries.flatMap(insideOf),
]
