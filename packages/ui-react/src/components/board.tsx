import * as React from 'react'

import { type IconName } from '../icons'
import { announce } from '../lib/announce'
import { cx } from '../lib/cx'
import { useFocusInView } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { useHeading } from '../lib/level'
import { toneIcon, type Tone } from '../lib/tone'
import { Avatar } from './avatar'
import { Icon } from './icon'
import { Menu } from './menu'

export interface BoardColumn {
  /** What `column` of a card points to. */
  id: string
  /** The name of the step. */
  label: string
  /** Colored only when the step means something: blocked, ready. */
  tone?: Tone
  /** Replaces the icon of the tone. */
  icon?: IconName
  /** On the right of the name: a total, a limit. */
  aside?: React.ReactNode
}
export interface BoardCard {
  /** Unique on the board. */
  id: string
  /** The id of the column it sits in. */
  column: string
  /** What the card is about. */
  title: string
  /** Its shape tells the kind, before the number. */
  icon?: IconName
  /** Its number, at the top. */
  code?: string
  /** On the right of the number: points, an age. */
  aside?: React.ReactNode
  /** The person on it. Empty: nobody yet. Missing: no avatar. */
  who?: string
  /** A few words at the bottom: what is blocking it. */
  note?: React.ReactNode
  /** The color of the note. */
  noteTone?: Tone
}
export interface BoardProps {
  /** The name of the board, for screen readers. */
  label: string
  /** The steps, from left to right. */
  columns: BoardColumn[]
  /** Every card, in display order. The app holds where each one is. */
  cards: BoardCard[]
  /** The id of the selected card. */
  selected?: string | null
  /** A card was clicked, most often to open its details. */
  onSelect?: (id: string) => void
  /** The card moved to another column: dragged, with the arrow keys, or from its Move menu. */
  onMove?: (id: string, column: string) => void
  /** The text of a column without cards. "Nothing here" by default. */
  empty?: string
}

/** Cards sorted by step. Drag them, move them with the left and right arrow keys, or from their menu. */
export function Board({
  label,
  columns,
  cards,
  selected,
  onSelect,
  onMove,
  empty,
}: BoardProps): React.JSX.Element {
  const labels = useLabels()
  const { Heading } = useHeading()
  const base = React.useId()
  const [held, hold] = React.useState<string | null>(null),
    [over, aim] = React.useState<string | null>(null),
    root = React.useRef<HTMLDivElement>(null),
    refocus = React.useRef<string | null>(null)
  useFocusInView(root)
  React.useEffect(() => {
    const id = refocus.current
    if (!id) return
    refocus.current = null
    root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`)?.focus()
  })
  const drop = () => {
    hold(null)
    aim(null)
  }
  const move = (id: string, to: string) => {
    if (cards.find((c) => c.id === id)?.column === to) return
    refocus.current = id
    onMove?.(id, to)
    announce(`${labels.movedTo} ${columns.find((k) => k.id === to)?.label ?? to}`)
  }
  return (
    <div ref={root} className="ih-board" role="group" aria-label={label}>
      <div style={{ '--n': columns.length } as React.CSSProperties}>
        {columns.map((k, i) => {
          const own = cards.filter((c) => c.column === k.id),
            tone = k.tone ?? 'muted'
          return (
            <div
              key={k.id}
              role="group"
              aria-labelledby={`${base}-${i}`}
              className={cx(
                'ih-board__col',
                held !== null && over === k.id && 'ih-board__col--over',
              )}
              onDragOver={(e) => {
                if (held === null) return
                e.preventDefault()
                if (over !== k.id) aim(k.id)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (held !== null) move(held, k.id)
                drop()
              }}
            >
              <Heading className="ih-board__name">
                <span className={`ih-${tone}`}>
                  <Icon name={k.icon ?? toneIcon[tone]} size={15} />
                </span>
                <span id={`${base}-${i}`} className={tone === 'muted' ? undefined : `ih-${tone}`}>
                  {k.label}
                </span>
                <i>{own.length}</i>
                {k.aside !== undefined && <i className="ih-node__end">{k.aside}</i>}
              </Heading>
              {own.length ? (
                <ul role="list">
                  {own.map((c) => (
                    <li key={c.id} className="ih-card-place">
                      <button
                        type="button"
                        data-card={c.id}
                        draggable={!!onMove}
                        className={cx('ih-card', held === c.id && 'ih-card--held')}
                        aria-pressed={onSelect && c.id === selected}
                        onClick={() => onSelect?.(c.id)}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', c.id)
                          e.dataTransfer.effectAllowed = 'move'
                          hold(c.id)
                        }}
                        onDragEnd={drop}
                        onKeyDown={(e) => {
                          const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key],
                            to = d && onMove ? columns[i + d] : undefined
                          if (!to) return
                          e.preventDefault()
                          move(c.id, to.id)
                        }}
                      >
                        {(c.code || c.icon || c.aside !== undefined) && (
                          <span className="ih-card__top">
                            {c.icon && <Icon name={c.icon} size={13} />}
                            {c.code}
                            {c.aside !== undefined && (
                              <span className="ih-node__end">{c.aside}</span>
                            )}
                          </span>
                        )}
                        <span className="ih-card__title">{c.title}</span>
                        {(c.who !== undefined || c.note) && (
                          <span className="ih-card__foot">
                            {c.who !== undefined && <Avatar name={c.who} />}
                            {c.note && (
                              <span className={`ih-${c.noteTone ?? 'muted'}`}>{c.note}</span>
                            )}
                          </span>
                        )}
                      </button>
                      {onMove && (
                        <div className="ih-card__move">
                          <Menu
                            label={`${labels.move} ${c.title}`}
                            size="small"
                            variant="ghost"
                            items={columns.map((to, at) => ({
                              label: to.label,
                              icon: to.icon ?? toneIcon[to.tone ?? 'muted'],
                              disabled: to.id === k.id,
                              shortcut: at === i + 1 ? '→' : at === i - 1 ? '←' : undefined,
                              onSelect: () => move(c.id, to.id),
                            }))}
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{empty ?? labels.nothing}</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
