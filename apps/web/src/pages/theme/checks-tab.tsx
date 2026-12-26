import { Button, List, ListRow, Notice } from '@industrieh/ui-react'
import { useState } from 'react'

import { readColor } from '../../theme/browser'
import { type Check, shown, sideOf } from '../../theme/checks'
import { repair } from '../../theme/quick'
import { shortName, type Theme, type Values } from '../../theme/values'
import type { ThemeState } from './use-theme'

/** A value that CSS cannot read, or that the preview does not show. */
export interface Wrong {
  name: string
  why: string
}

/** Everything that is hard to read because of one color, in one theme. */
interface Trouble {
  front: string
  side: Theme
  /** The worst first. */
  checks: Check[]
}

function troubles(low: Check[]): Trouble[] {
  const found = new Map<string, Trouble>()
  for (const check of low) {
    const side = sideOf(check)
    const key = `${check.front} ${side}`
    const known = found.get(key)
    if (known) known.checks.push(check)
    else found.set(key, { front: check.front, side, checks: [check] })
  }
  return [...found.values()]
}

/** `block 3.1, head 3.4 and 2 more`. */
function places(checks: Check[]): string {
  const all = [...new Map(checks.map(({ ground, ratio }) => [ground, ratio]))]
  const first = all.slice(0, 3).map(([ground, ratio]) => `${ground} ${shown(ratio)}`)
  const more = all.length - first.length
  return first.join(', ') + (more > 0 ? ` and ${more} more` : '')
}

interface ChecksTabProps {
  theme: ThemeState
  low: Check[]
  wrong: Wrong[]
  /** Goes to a variable. */
  onEdit: (name: string, mode?: Theme) => void
}

export function ChecksTab({ theme: { values, set }, low, wrong, onEdit }: ChecksTabProps) {
  /** The ones that no lightness could save, for this theme. */
  const [stuck, setStuck] = useState<{ values: Values; keys: string[] } | null>(null)
  const list = troubles(low)
  const isStuck = ({ front, side }: Trouble) =>
    stuck?.values === values && stuck.keys.includes(`${front} ${side}`)

  const fix = (wanted: Trouble[]) => {
    const keys: string[] = []
    let next = values
    for (const { front, side } of wanted) {
      const fixed = repair(next, front, side, readColor)
      if (fixed) next = fixed
      else keys.push(`${front} ${side}`)
    }
    if (next !== values) set(next)
    setStuck({ values: next, keys })
  }

  if (list.length === 0 && wrong.length === 0)
    return (
      <div className="flex flex-col gap-3 p-4">
        <Notice tone="ok" title="Everything can be read">
          Texts reach 4.5:1 and marks 3:1, in both themes, on every background they are used on.
        </Notice>
        <Limits />
      </div>
    )

  return (
    <div className="flex flex-col">
      {wrong.length > 0 && (
        <List>
          {wrong.map(({ name, why }) => (
            <ListRow
              key={name}
              tone="danger"
              icon="error"
              title={<span className="font-mono text-sm">{shortName(name)}</span>}
              detail={`Its value ${why}.`}
              aside={
                <Button size="small" label={`Edit ${shortName(name)}`} onClick={() => onEdit(name)}>
                  Edit
                </Button>
              }
            />
          ))}
        </List>
      )}
      {list.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-3 border-y border-line bg-head px-4 py-3 first:border-t-0">
            <p className="text-sm">
              Texts need a contrast of 4.5, marks 3. Fixing a color makes it darker or lighter, just
              enough.
            </p>
            <Button size="small" onClick={() => fix(list)}>
              Fix all
            </Button>
          </div>
          <List>
            {list.map((trouble) => {
              const { front, side, checks } = trouble
              const name = `${front}, ${side} theme`
              return (
                <ListRow
                  key={name}
                  tone="warn"
                  icon="warning"
                  title={
                    <>
                      <span className="font-mono text-sm">{front}</span>, {side} theme
                    </>
                  }
                  detail={
                    isStuck(trouble)
                      ? `No lightness is read on all of: ${places(checks)}. Change these backgrounds.`
                      : `Hard to see on ${places(checks)}`
                  }
                  aside={
                    <span className="flex gap-2">
                      {!isStuck(trouble) && (
                        <Button size="small" label={`Fix ${name}`} onClick={() => fix([trouble])}>
                          Fix
                        </Button>
                      )}
                      <Button
                        size="small"
                        variant="ghost"
                        label={`Edit ${name}`}
                        onClick={() => onEdit(`--color-${front}`, side)}
                      >
                        Edit
                      </Button>
                    </span>
                  }
                />
              )
            })}
          </List>
        </>
      )}
      <div className="border-t border-line p-4">
        <Limits />
      </div>
    </div>
  )
}

function Limits() {
  return (
    <p className="text-sm text-muted">
      A color that lets the page through is measured on the darkest and the lightest of what is
      behind it. An image is not measured.
    </p>
  )
}
