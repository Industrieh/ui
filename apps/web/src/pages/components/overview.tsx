import { Box, Counter, EmptyState, Field } from '@industrieh/ui-react'
import { useState } from 'react'

import { type Entry, groups } from '../../entries'
import { findPages } from '../../site/find'
import { PICTOS } from '../../site/pictos'
import { href } from '../../site/route'

/** Every component at a glance, by family, with a search. */
export function Overview() {
  const [query, setQuery] = useState('')

  // Each family stays in its place: only what does not answer goes away.
  const found = findPages(query)
  const shown = groups
    .map(({ title, entries }) => ({ title, entries: entries.filter((entry) => found.has(entry)) }))
    .filter(({ entries }) => entries.length > 0)
  const count = shown.reduce((sum, { entries }) => sum + entries.length, 0)

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-[62ch] flex-col gap-2">
          <h1>Components</h1>
          <p className="text-muted">
            Every component of the packages, by family. Each page shows it live, with its code, its
            props and when to use it.
          </p>
        </div>
        <Field
          type="search"
          label="Search the components"
          hideLabel
          icon="search"
          placeholder="Search"
          className="w-full sm:w-72"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {/* The list changes below the field: said to who does not see it. */}
        <p role="status" className="sr-only">
          {query.trim() && (count === 1 ? '1 component' : `${count} components`)}
        </p>
      </div>

      {shown.length === 0 && (
        <Box>
          <EmptyState title="No component matches">
            Try another word, like list, date or menu.
          </EmptyState>
        </Box>
      )}
      {shown.map(({ title, entries }) => (
        <section key={title} className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            {title}
            <Counter>{entries.length}</Counter>
          </h2>
          <ul role="list" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {entries.map((entry) => (
              <li key={entry.id}>
                <Card entry={entry} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** One component as a card: its drawing, its name, when to use it. */
function Card({ entry }: { entry: Entry }) {
  return (
    <a
      href={href({ page: 'components', id: entry.id })}
      className="flex h-full flex-col overflow-hidden rounded-block border border-line bg-block transition-colors hover:border-control"
    >
      {/* The drawing fits inside the frame: an SVG at full width would make it taller. */}
      <div className="relative aspect-[16/10] border-b border-line bg-ground">
        <div className="absolute inset-2 flex items-center justify-center sm:inset-3">
          {PICTOS[entry.id]}
        </div>
      </div>
      <div className="flex flex-col gap-1 px-3 pt-2.5 pb-3 sm:px-4 sm:pt-3 sm:pb-4">
        <span className="font-semibold">{entry.name}</span>
        {/* On a phone, two cards a row: the name is enough. */}
        <span className="hidden text-sm text-muted sm:line-clamp-2">{entry.use}</span>
      </div>
    </a>
  )
}
