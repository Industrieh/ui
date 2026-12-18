import {
  Box,
  Button,
  Counter,
  EmptyState,
  Field,
  Icon,
  Select,
  SideNav,
  Tabs,
  Tag,
} from '@industrieh/ui-react'
import { useEffect, useRef, useState } from 'react'

import { entries, type Entry, groups } from '../catalog'
import { Code } from '../site/code'
import { source } from '../site/links'
import { Picto } from '../site/pictos'
import { href } from '../site/route'

/** The id of the overview in the menus: no component has it. */
const ALL = 'all'

const open = (id: string) => {
  location.hash = href({ page: 'components', id: id === ALL ? undefined : id })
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
          <Picto id={entry.id} />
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

const matches = (entry: Entry, query: string) =>
  `${entry.name} ${entry.use}`.toLowerCase().includes(query)

/** Every component at a glance, by family, with a search. */
function Overview() {
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)

  // `/` searches, as everywhere in the guidelines.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.key !== '/' || target.closest('input, textarea, [contenteditable]')) return
      e.preventDefault()
      search.current?.focus()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])

  const q = query.trim().toLowerCase()
  const shown = groups
    .map((g) => ({ ...g, entries: g.entries.filter((e) => matches(e, q)) }))
    .filter((g) => g.entries.length > 0)

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-[62ch] flex-col gap-2">
          <h1>Components</h1>
          <p className="text-muted">
            Every component of the packages, by family. Each page shows it live, with its code.
          </p>
        </div>
        <Field
          ref={search}
          type="search"
          label="Search the components"
          hideLabel
          icon="search"
          shortcut="/"
          placeholder="Search"
          className="w-full sm:w-72"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {shown.length === 0 ? (
        <Box>
          <EmptyState title="No component matches">
            Try another word, like list, date or menu.
          </EmptyState>
        </Box>
      ) : (
        shown.map((g) => (
          <section key={g.title} className="flex flex-col gap-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              {g.title}
              <Counter>{g.entries.length}</Counter>
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {g.entries.map((e) => (
                <li key={e.id}>
                  <Card entry={e} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}

function Example({ entry }: { entry: Entry }) {
  const at = entries.indexOf(entry)
  const previous = entries[at - 1]
  const next = entries[at + 1]
  const { Example: Live } = entry
  return (
    <article className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1>{entry.name}</h1>
          {entry.desktop && <Tag>ui-react/desktop</Tag>}
        </div>
        <p className="max-w-[70ch] text-muted">{entry.use}</p>
      </div>

      <Tabs
        // A new page starts on its preview.
        key={entry.id}
        label={`${entry.name}, example`}
        items={[
          {
            id: 'preview',
            label: 'Preview',
            content: (
              <div className="relative flex min-h-48 flex-col justify-center overflow-hidden rounded-block border border-line p-4 sm:p-8">
                {/* A block, so that a lone button keeps its width. */}
                <div className="min-w-0">
                  <Live />
                </div>
              </div>
            ),
          },
          {
            id: 'code',
            label: 'Code',
            content: <Code title={`${entry.id}.tsx`} code={entry.code} />,
          },
        ]}
      />

      <p className="text-muted">
        Source:{' '}
        {entry.files.map((file, i) => (
          <span key={file}>
            {i > 0 && ', '}
            <a href={source(`packages/ui-react/src/components/${file}.tsx`)}>{file}.tsx</a>
          </span>
        ))}
      </p>

      <nav
        aria-label="Next components"
        className="flex flex-wrap justify-between gap-3 border-t border-line pt-6"
      >
        {previous ? (
          <Button href={href({ page: 'components', id: previous.id })} icon="chevron-left">
            {previous.name}
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button href={href({ page: 'components', id: next.id })}>
            {next.name}
            <Icon name="chevron-right" />
          </Button>
        )}
      </nav>
    </article>
  )
}

export function Components({ id }: { id?: string }) {
  const entry = entries.find((e) => e.id === id)
  if (!entry) return <Overview />
  return (
    <div className="grid gap-6 md:grid-cols-[208px_minmax(0,1fr)] md:gap-10">
      <div className="md:hidden">
        <Select
          label="Component"
          value={entry.id}
          onChange={open}
          options={[
            { value: ALL, label: 'All components' },
            ...entries.map((e) => ({ value: e.id, label: e.name })),
          ]}
        />
      </div>
      <div className="hidden md:block">
        <div className="sticky top-6 max-h-[calc(100vh-48px)] overflow-y-auto pb-6 [scrollbar-width:none]">
          <SideNav
            label="Components"
            value={entry.id}
            onSelect={open}
            groups={[
              { items: [{ id: ALL, label: 'All components' }] },
              ...groups.map((g) => ({
                title: g.title,
                items: g.entries.map((e) => ({ id: e.id, label: e.name })),
              })),
            ]}
          />
        </div>
      </div>
      <Example entry={entry} />
    </div>
  )
}
