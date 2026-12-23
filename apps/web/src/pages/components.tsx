import {
  Box,
  Button,
  Counter,
  EmptyState,
  Field,
  Icon,
  type IconName,
  Kbd,
  Notice,
  Segmented,
  Select,
  SideNav,
  Tabs,
  Tag,
} from '@industrieh/ui-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import api from 'virtual:api'

import { entries, type Entry, type Example, groups } from '../catalog'
import type { Doc } from '../docs'
import { Code } from '../site/code'
import { Phone } from '../site/phone'
import { Picto } from '../site/pictos'
import { Props } from '../site/props'
import { rich } from '../site/rich'
import { goTo, href, phoneUrl } from '../site/route'
import { Part } from '../site/section'
import { useInPhone, useSettings } from '../site/settings'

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

  const q = query.trim().toLowerCase()
  const shown = groups
    .map((g) => ({ ...g, entries: g.entries.filter((e) => matches(e, q)) }))
    .filter((g) => g.entries.length > 0)
  const count = shown.reduce((sum, g) => sum + g.entries.length, 0)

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
          {q && (count === 1 ? '1 component' : `${count} components`)}
        </p>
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
            <ul
              role="list"
              className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
            >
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

/** What a page is made of, for the links at its top. */
const SECTIONS = [
  { id: 'usage', label: 'When to use it' },
  { id: 'examples', label: 'Examples' },
  { id: 'props', label: 'Props' },
  { id: 'keyboard', label: 'Keyboard' },
  { id: 'accessibility', label: 'Accessibility and tips' },
]

const jump = (section: string) => goTo(document.getElementById(section))

/** Computer or phone, for every example at once. */
function ScreenChoice() {
  const { screen, setScreen } = useSettings()
  return (
    <Segmented
      label="Show the examples on"
      value={screen}
      onChange={setScreen}
      options={[
        { value: 'computer', label: 'Computer' },
        { value: 'phone', label: 'Phone' },
      ]}
    />
  )
}

/** An example in a phone, and a way to open it alone, on a real one. */
function InPhone({ name, example, size }: { name: string; example: Example; size?: 'short' }) {
  return (
    <div className="flex flex-col gap-4 rounded-block border border-line p-2 sm:p-6">
      <Phone screen={example.name} label={`${name}, on a phone`} size={size} />
      <p className="text-center text-sm text-muted">
        <a className="underline" href={phoneUrl(example.name)} target="_blank" rel="noreferrer">
          Open the screen alone, in a new tab
        </a>
      </p>
    </div>
  )
}

/** An example, live, then its code. */
function Demo({
  name,
  example,
  phone,
  size,
}: {
  name: string
  example: Example
  /** In a phone, instead of in the page. */
  phone: boolean
  size?: 'short'
}) {
  const { Live, file, code } = example
  return (
    <Tabs
      label={`${name}, example`}
      items={[
        {
          id: 'preview',
          label: 'Preview',
          content: phone ? (
            <InPhone name={name} example={example} size={size} />
          ) : (
            <div className="relative flex min-h-48 flex-col justify-center overflow-hidden rounded-block border border-line p-4 sm:p-8">
              {/* A block, so that a lone button keeps its width. */}
              <div className="min-w-0">
                <Live />
              </div>
            </div>
          ),
        },
        { id: 'code', label: 'Code', content: <Code title={file} code={code} /> },
      ]}
    />
  )
}

/** Short sentences, one per line, with the same icon. */
function Points({ icon, items }: { icon: IconName; items: ReactNode[] }) {
  return (
    <ul role="list" className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-1 shrink-0 text-muted">
            <Icon name={icon} />
          </span>
          <span className="min-w-0 max-w-[75ch]">{item}</span>
        </li>
      ))}
    </ul>
  )
}

function Usage({ doc }: { doc: Doc }) {
  return (
    <div className={doc.instead ? 'grid gap-4 lg:grid-cols-2' : undefined}>
      <Box title="Use it for" level={3}>
        <Points icon="check" items={doc.use.map((text) => rich(text))} />
      </Box>
      {doc.instead && (
        <Box title="Use something else for" level={3}>
          <Points
            icon="arrow-right"
            items={doc.instead.map(([need, id]) => (
              <>
                {rich(need)}: <PageLink id={id} />
              </>
            ))}
          />
        </Box>
      )}
    </div>
  )
}

function Keys({ keys }: { keys: NonNullable<Doc['keys']> }) {
  return (
    <Box flush>
      <dl>
        {keys.map(([names, does]) => (
          <div
            key={`${names.join()} ${does}`}
            className="grid gap-x-5 gap-y-1.5 border-t border-line px-4 py-3 first:border-t-0 sm:grid-cols-[200px_minmax(0,1fr)]"
          >
            <dt className="flex flex-wrap items-center gap-1.5">
              {names.map((k) => (
                <Kbd key={k}>{k}</Kbd>
              ))}
            </dt>
            <dd>{rich(does)}</dd>
          </div>
        ))}
      </dl>
    </Box>
  )
}

function PageLink({ id }: { id: string }) {
  const entry = entries.find((e) => e.id === id)
  if (!entry) throw new Error(`docs.ts links to ${id}, which has no page`)
  return (
    <a className="underline" href={href({ page: 'components', id })}>
      {entry.name}
    </a>
  )
}

/** Everything about one component. */
function Reference({ entry, section }: { entry: Entry; section?: string }) {
  const at = entries.indexOf(entry)
  const previous = entries[at - 1]
  const next = entries[at + 1]
  const { doc, name } = entry
  const inPhone = useInPhone()
  const phone = inPhone && !entry.desktop
  const documented = api.filter((c) => entry.files.includes(c.file))
  const from = entry.desktop ? '@industrieh/ui-react/desktop' : '@industrieh/ui-react'

  const has: Record<string, boolean> = {
    examples: entry.more.length > 0,
    props: documented.length > 0,
    keyboard: doc.keys !== undefined,
  }
  const sections = SECTIONS.filter((s) => has[s.id] !== false)

  // A link to a section, opened from somewhere else.
  useEffect(() => {
    if (section) jump(section)
  }, [section])

  return (
    <article className="flex min-w-0 flex-col gap-10">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1>{name}</h1>
            {entry.desktop && <Tag>ui-react/desktop</Tag>}
          </div>
          <p className="max-w-[70ch] text-base">{entry.use}</p>
          {doc.about.map((text) => (
            <p key={text} className="max-w-[75ch] text-muted">
              {rich(text)}
            </p>
          ))}
        </div>

        <nav aria-label="On this page" className="flex flex-wrap gap-x-5 gap-y-2">
          {sections.map((s) => (
            <a
              key={s.id}
              className="text-muted underline hover:text-ink"
              href={href({ page: 'components', id: entry.id, section: s.id })}
              // The address does not change on a second click: the jump is asked for here.
              onClick={() => jump(s.id)}
            >
              {s.label}
            </a>
          ))}
        </nav>

        {entry.desktop && inPhone && (
          <Notice tone="info" title="Only in a desktop app.">
            {name} stays shown as on a computer.
          </Notice>
        )}

        <Demo name={name} example={entry.main} phone={phone} />

        {documented.length > 0 && (
          <Code
            title="Import"
            code={`import { ${documented.map((c) => c.name).join(', ')} } from '${from}'`}
          />
        )}
      </div>

      <Part id="usage" title="When to use it">
        <Usage doc={doc} />
      </Part>

      {entry.more.length > 0 && (
        <Part id="examples" title="Examples">
          <div className="flex flex-col gap-8">
            {entry.more.map((example) => (
              <div key={example.file} className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold">{example.title}</h3>
                  <p className="max-w-[75ch] text-muted">{rich(example.note)}</p>
                </div>
                <Demo name={example.title} example={example} phone={phone} size="short" />
              </div>
            ))}
          </div>
        </Part>
      )}

      {documented.length > 0 && (
        <Part id="props" title="Props">
          <div className="flex flex-col gap-10">
            {documented.map((c) => (
              <Props key={c.name} component={c} />
            ))}
          </div>
        </Part>
      )}

      {doc.keys && (
        <Part id="keyboard" title="Keyboard">
          <Keys keys={doc.keys} />
        </Part>
      )}

      <Part id="accessibility" title="Accessibility and tips">
        <Points icon="check" items={doc.accessibility.map((text) => rich(text))} />
      </Part>

      <Part title="See also">
        <ul role="list" className="flex flex-wrap gap-x-5 gap-y-2">
          {doc.related.map((id) => (
            <li key={id}>
              <PageLink id={id} />
            </li>
          ))}
        </ul>
      </Part>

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

export function Components({ id, section }: { id?: string; section?: string }) {
  const entry = entries.find((e) => e.id === id),
    current = entry?.id,
    list = useRef<HTMLDivElement>(null)
  // The list is longer than the screen. Coming from a link, its current page is in sight too.
  useEffect(() => {
    const around = list.current?.getBoundingClientRect(),
      at = current && list.current?.querySelector('[aria-current]')?.getBoundingClientRect()
    if (around && at && (at.top < around.top || at.bottom > around.bottom))
      list.current?.scrollBy(0, at.top - around.top - around.height / 2)
  }, [current])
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
        <div className="sticky top-6 flex max-h-[calc(100vh-24px)] flex-col gap-3">
          <ScreenChoice />
          {/* The scrollbar goes in the space between the columns. */}
          <div
            ref={list}
            className="-mr-3 min-h-0 overflow-y-auto pt-2 pb-6 [scrollbar-width:thin]"
          >
            <div className="w-52">
              <SideNav
                label="Components"
                value={entry.id}
                groups={[
                  {
                    items: [
                      { id: ALL, label: 'All components', href: href({ page: 'components' }) },
                    ],
                  },
                  ...groups.map((g) => ({
                    title: g.title,
                    items: g.entries.map((e) => ({
                      id: e.id,
                      label: e.name,
                      href: href({ page: 'components', id: e.id }),
                    })),
                  })),
                ]}
              />
            </div>
          </div>
        </div>
      </div>
      {/* A new page starts on its previews. */}
      <Reference key={entry.id} entry={entry} section={section} />
    </div>
  )
}
