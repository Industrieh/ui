import { Accordion, Button, EmptyState, Field, Select, Status, Tag } from '@industrieh/ui-react'
import { useEffect, useState } from 'react'

// Not exported by the package: there, `CommandPalette` is what uses it.
import { search } from '../../../../../packages/ui-react/src/lib/search'
import { wrongWith } from '../../theme/browser'
import { type Check, isLow, shown, sideOf } from '../../theme/checks'
import {
  readSides,
  resolve,
  shortName,
  type Theme,
  THEME,
  valueOf,
  type Values,
  withSide,
} from '../../theme/values'
import { ColorField } from './inputs'
import type { ThemeState } from './use-theme'

const GROUPS = THEME.map(({ title, variables }) => ({
  title,
  variables: variables.filter(({ name }) => name.startsWith('--color-')),
})).filter(({ variables }) => variables.length > 0)

/** Every color, as a search sees it. */
const COLORS = GROUPS.flatMap(({ title, variables }) =>
  variables.map((one) => ({
    ...one,
    label: shortName(one.name),
    detail: one.usage,
    group: title,
  })),
)

const groupOf = (name: string) =>
  GROUPS.find(({ variables }) => variables.some((one) => one.name === name))?.title

interface ColorsTabProps {
  theme: ThemeState
  checks: Check[]
  /** The variable that is open, by name. */
  open: string | null
  onOpen: (name: string | null) => void
  /** The preview shows the theme whose color moves. */
  onMode: (mode: Theme) => void
}

export function ColorsTab({ theme, checks, open, onOpen, onMode }: ColorsTabProps) {
  const [text, setText] = useState('')
  const [group, setGroup] = useState(groupOf(open ?? '') ?? GROUPS[0]?.title ?? '')
  const wanted = text.trim()
  const list = wanted
    ? search(COLORS, wanted).map(({ item }) => item)
    : (GROUPS.find(({ title }) => title === group)?.variables ?? [])

  // Opened from the checks: the row can be far down the list.
  useEffect(() => {
    document.querySelector('[data-variable]')?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <Field
          label="Find a color"
          hideLabel
          type="search"
          icon="search"
          placeholder="Find a color: button, code, dialog"
          value={text}
          onChange={(e) => setText(e.currentTarget.value)}
        />
        {!wanted && (
          <Select
            label="Group"
            hideLabel
            value={group}
            onChange={setGroup}
            options={GROUPS.map(({ title }) => title)}
          />
        )}
      </div>
      {list.length === 0 && <EmptyState title="No color has this name" />}
      <Accordion
        value={open}
        onChange={onOpen}
        items={list.map(({ name, usage }) => ({
          id: name,
          title: <span className="font-mono text-sm">{shortName(name)}</span>,
          detail: usage,
          aside: (
            <span className="flex items-center gap-2">
              {theme.values[name] !== undefined && <Tag>Changed</Tag>}
              <Swatches values={theme.values} name={name} />
            </span>
          ),
          content: <Editor theme={theme} name={name} checks={checks} onMode={onMode} />,
        }))}
      />
    </div>
  )
}

const SIDES: { id: Theme; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
]

function Swatches({ values, name }: { values: Values; name: string }) {
  return (
    <span aria-hidden className="flex">
      {SIDES.map(({ id }) => (
        <span
          key={id}
          className="size-6 border border-control first:rounded-l-inner first:border-r-0 last:rounded-r-inner"
          style={{ backgroundColor: resolve(values, valueOf(values, name), id) }}
        />
      ))}
    </span>
  )
}

function Editor({
  theme: { values, setOne },
  name,
  checks,
  onMode,
}: Pick<ColorsTabProps, 'theme' | 'checks' | 'onMode'> & { name: string }) {
  const value = valueOf(values, name)
  const sides = readSides(value)
  const short = shortName(name)
  return (
    <div data-variable={name} className="flex flex-col gap-4">
      {SIDES.map(({ id, label }) => (
        <div key={id} className="flex flex-col gap-2">
          <ColorField
            name={`${short}, ${id} theme`}
            label={label}
            value={sides[id]}
            shown={resolve(values, value, id)}
            check={(text) => wrongWith(values, name, text)}
            opacity
            onChange={(color) => {
              setOne(name, withSide(value, id, color))
              onMode(id)
            }}
          />
          <Lowest checks={checks} name={short} side={id} />
        </div>
      ))}
      {values[name] !== undefined && (
        <Button size="small" icon="undo" className="self-start" onClick={() => setOne(name, '')}>
          Back to the default
        </Button>
      )}
    </div>
  )
}

/** The pair of this color that is the hardest to read. */
function Lowest({ checks, name, side }: { checks: Check[]; name: string; side: Theme }) {
  // They come sorted, the worst first.
  const worst = checks.find(
    (check) => (check.front === name || check.ground === name) && sideOf(check) === side,
  )
  if (!worst) return null
  return (
    <p className="text-sm">
      <Status tone={isLow(worst) ? 'warn' : 'ok'}>
        {`Contrast ${shown(worst.ratio)}, needs ${worst.least}: ${worst.front} on ${worst.ground}`}
      </Status>
    </p>
  )
}
