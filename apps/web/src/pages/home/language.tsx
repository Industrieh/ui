import { Box, Icon, type IconName, Status, type Tone } from '@industrieh/ui-react'
import { Fragment } from 'react'

import { Heading } from './heading'

const MEANINGS: { tone: Tone; color: string; meaning: string }[] = [
  { tone: 'ok', color: 'Green', meaning: 'Done, online, improving.' },
  { tone: 'warn', color: 'Amber', meaning: 'It works, but needs a look.' },
  { tone: 'danger', color: 'Red', meaning: 'Broken, or about to be deleted.' },
]

const BRANCHES: { icon: IconName; kind: string; name: string; tone: Tone; state: string }[] = [
  { icon: 'shape-target', kind: 'Main', name: 'main', tone: 'ok', state: 'Up to date' },
  { icon: 'shape-triangle', kind: 'Release', name: 'release/2.4', tone: 'warn', state: 'Behind' },
  { icon: 'shape-star', kind: 'Feature', name: 'feat/checkout', tone: 'ok', state: 'Ready' },
  { icon: 'shape-diamond', kind: 'Bug', name: 'fix/cart-total', tone: 'danger', state: 'Conflict' },
]

/** The language of the shapes and of the colors, on the branches of a project. */
export function Language() {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-6">
        <Heading title="The shape says what it is. The color says how it is.">
          Each kind of object keeps one shape everywhere: tree, board, buttons. Color stays free for
          the state, and always comes with a word. Two things read at a glance, without a legend.
        </Heading>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2">
          {MEANINGS.map(({ tone, color, meaning }) => (
            <Fragment key={tone}>
              <dt>
                <Status tone={tone}>{color}</Status>
              </dt>
              <dd className="text-muted">{meaning}</dd>
            </Fragment>
          ))}
        </dl>
      </div>
      <Box title="Branches" level={3} count={BRANCHES.length} flush>
        <ul role="list" className="divide-y divide-line">
          {BRANCHES.map(({ icon, kind, name, tone, state }) => (
            <li
              key={name}
              className="grid grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3"
            >
              <Icon name={icon} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{name}</span>
                <span className="text-sm text-muted">{kind}</span>
              </span>
              <Status tone={tone}>{state}</Status>
            </li>
          ))}
        </ul>
      </Box>
    </section>
  )
}
