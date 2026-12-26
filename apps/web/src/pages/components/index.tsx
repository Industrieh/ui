import { Segmented, Select, SideNav } from '@industrieh/ui-react'
import { useEffect, useRef } from 'react'

import { entries, groups } from '../../entries'
import { href } from '../../site/route'
import { asOptions, SCREENS, useSettings } from '../../site/settings'
import { Overview } from './overview'
import { Reference } from './reference'

/** The overview in the menus. No component has this id. */
const ALL = { id: 'all', label: 'All components' }

/** The components: all of them, or the one of the address, next to the list of the others. */
export function Components({ id, section }: { id?: string; section?: string }) {
  const entry = entries.find((one) => one.id === id)
  if (!entry) return <Overview />
  return (
    <div className="grid gap-6 md:grid-cols-[208px_minmax(0,1fr)] md:gap-10">
      <div className="md:hidden">
        <Select
          label="Component"
          value={entry.id}
          onChange={(value) => {
            location.hash = href({ page: 'components', id: value === ALL.id ? undefined : value })
          }}
          options={asOptions([ALL, ...entries.map((e) => ({ id: e.id, label: e.name }))])}
        />
      </div>
      <div className="hidden md:block">
        <div className="sticky top-6 flex max-h-[calc(100vh-24px)] flex-col gap-3">
          <ScreenChoice />
          <PageList current={entry.id} />
        </div>
      </div>
      {/* A new page starts on its previews. */}
      <Reference key={entry.id} entry={entry} section={section} />
    </div>
  )
}

/** Computer or phone, for every example at once. */
function ScreenChoice() {
  const { screen, setScreen } = useSettings()
  return (
    <Segmented
      label="Show the examples on"
      value={screen}
      onChange={setScreen}
      options={asOptions(SCREENS)}
    />
  )
}

/** The list of the pages. It scrolls on its own: it is longer than the screen. */
function PageList({ current }: { current: string }) {
  const list = useRef<HTMLDivElement>(null)

  // Coming from another page, the current one can be out of sight in the list.
  useEffect(() => {
    const address = href({ page: 'components', id: current })
    const link = list.current?.querySelector(`[href="${address}"]`)
    if (!list.current || !link) return
    const around = list.current.getBoundingClientRect()
    const at = link.getBoundingClientRect()
    if (at.top < around.top || at.bottom > around.bottom)
      list.current.scrollBy(0, at.top - around.top - around.height / 2)
  }, [current])

  return (
    // The scrollbar goes in the space between the columns.
    <div
      ref={list}
      className="-mr-3 min-h-0 overflow-y-auto pt-2 pb-6 [scrollbar-width:thin] look:mr-0 look:rounded-block look:border look:border-line look:bg-block look:px-1.5"
    >
      <div className="w-52 look:w-auto">
        <SideNav
          label="Components"
          value={current}
          groups={[
            { items: [{ ...ALL, href: href({ page: 'components' }) }] },
            ...groups.map((group) => ({
              title: group.title,
              items: group.entries.map(({ id, name }) => ({
                id,
                label: name,
                href: href({ page: 'components', id }),
              })),
            })),
          ]}
        />
      </div>
    </div>
  )
}
