import { Box, Button, Icon, type IconName, Kbd, Notice, Tag } from '@industrieh/ui-react'
import { CodeBlock } from '@industrieh/ui-react/docs'
import type { ReactNode } from 'react'
import api from 'virtual:api'

import type { PageId } from '../../catalog'
import type { Doc } from '../../docs'
import { entries, type Entry } from '../../entries'
import { goTo, useSection } from '../../site/navigation'
import { Part } from '../../site/part'
import { Props } from '../../site/props'
import { rich } from '../../site/rich'
import { href } from '../../site/route'
import { useInPhone } from '../../site/settings'
import { Demo } from './demo'

/** Everything about one component. */
export function Reference({ entry, section }: { entry: Entry; section?: string }) {
  const { id, name, doc } = entry
  useSection(section)
  const inPhone = useInPhone()
  const phone = inPhone && !entry.desktop
  const documented = api.filter((component) => entry.files.includes(component.file))
  // `ui-react/desktop`, `ui-react/docs`: not where the others are.
  const from = documented[0]?.from.replace('@industrieh/', '')

  // Each part has its link at the top of the page. One that has nothing to say is left out.
  const parts: { id: string; title: string; content: ReactNode }[] = [
    { id: 'usage', title: 'When to use it', content: <Usage doc={doc} /> },
    {
      id: 'examples',
      title: 'Examples',
      content: entry.more.length > 0 && <Examples entry={entry} phone={phone} />,
    },
    {
      id: 'props',
      title: 'Props',
      content: documented.length > 0 && (
        <div className="flex flex-col gap-10">
          {documented.map((component) => (
            <Props key={component.name} component={component} />
          ))}
        </div>
      ),
    },
    { id: 'keyboard', title: 'Keyboard', content: doc.keys && <Keys keys={doc.keys} /> },
    {
      id: 'accessibility',
      title: 'Accessibility and tips',
      content: <Points icon="check" items={doc.accessibility.map(rich)} />,
    },
  ].filter((part) => part.content)

  return (
    <article className="flex min-w-0 flex-col gap-10">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1>{name}</h1>
            {from && from !== 'ui-react' && <Tag>{from}</Tag>}
          </div>
          <p className="max-w-[70ch] text-base">{entry.use}</p>
          {doc.about.map((text) => (
            <p key={text} className="max-w-[75ch] text-muted">
              {rich(text)}
            </p>
          ))}
        </div>

        <nav aria-label="On this page" className="flex flex-wrap gap-x-5 gap-y-2">
          {parts.map((part) => (
            <a
              key={part.id}
              className="text-muted underline hover:text-ink"
              href={href({ page: 'components', id, section: part.id })}
              // On a second click the address stays the same: `useSection` would not notice.
              onClick={() => goTo(document.getElementById(part.id))}
            >
              {part.title}
            </a>
          ))}
        </nav>

        {entry.desktop && inPhone && (
          <Notice tone="info" title="Only in a desktop app.">
            {name} stays shown as on a computer.
          </Notice>
        )}

        <Demo name={name} example={entry.main} phone={phone} />

        {documented[0] && (
          <CodeBlock
            title="Import"
            code={`import { ${documented.map((component) => component.name).join(', ')} } from '${documented[0].from}'`}
          />
        )}
      </div>

      {parts.map((part) => (
        <Part key={part.id} id={part.id} title={part.title}>
          {part.content}
        </Part>
      ))}

      <Part title="See also">
        <ul role="list" className="flex flex-wrap gap-x-5 gap-y-2">
          {doc.related.map((other) => (
            <li key={other}>
              <PageLink id={other} />
            </li>
          ))}
        </ul>
      </Part>

      <Neighbors entry={entry} />
    </article>
  )
}

function Usage({ doc }: { doc: Doc }) {
  return (
    <div className={doc.instead ? 'grid gap-4 lg:grid-cols-2' : undefined}>
      <Box title="Use it for" level={3}>
        <Points icon="check" items={doc.use.map(rich)} />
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

/** The examples after the main one. */
function Examples({ entry, phone }: { entry: Entry; phone: boolean }) {
  return (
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
              {names.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </dt>
            <dd>{rich(does)}</dd>
          </div>
        ))}
      </dl>
    </Box>
  )
}

/** A link to the page of another component, by its name. */
function PageLink({ id }: { id: PageId }) {
  return (
    <a className="underline" href={href({ page: 'components', id })}>
      {entries.find((entry) => entry.id === id)?.name}
    </a>
  )
}

/** The way to the page before and to the page after, in the order of the menu. */
function Neighbors({ entry }: { entry: Entry }) {
  const at = entries.indexOf(entry)
  const previous = entries[at - 1]
  const next = entries[at + 1]
  return (
    <nav
      aria-label="Next components"
      className="flex flex-wrap justify-between gap-3 border-t border-line pt-6"
    >
      {previous ? (
        <Button href={href({ page: 'components', id: previous.id })} icon="chevron-left">
          {previous.name}
        </Button>
      ) : (
        // Keeps the other link on the right.
        <span />
      )}
      {next && (
        <Button href={href({ page: 'components', id: next.id })}>
          {next.name}
          <Icon name="chevron-right" />
        </Button>
      )}
    </nav>
  )
}
