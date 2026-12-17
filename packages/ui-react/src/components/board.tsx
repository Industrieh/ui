import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { toneIcon, type Tone } from '../lib/tone'
import { Avatar } from './avatar'
import { Icon } from './icon'

export interface BoardColumn {
  id: string
  label: string
  /** Colorée seulement si l'étape veut dire quelque chose : bloqué, prêt. */
  tone?: Tone
  icon?: IconName
  aside?: React.ReactNode
}
export interface BoardCard {
  id: string
  column: string
  title: string
  icon?: IconName
  /** Son numéro, en haut. */
  code?: string
  aside?: React.ReactNode
  /** Vide : personne encore. Absent : pas d'avatar. */
  who?: string
  note?: React.ReactNode
  noteTone?: Tone
}
export interface BoardProps {
  label: string
  columns: BoardColumn[]
  cards: BoardCard[]
  selected?: string | null
  onSelect?: (id: string) => void
  /** La carte a changé de colonne, à la souris ou avec les flèches. */
  onMove?: (id: string, column: string) => void
  empty?: string
}

/** Des cartes rangées par étape. On les glisse, ou on les déplace avec les flèches gauche et droite. */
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
  const [held, hold] = React.useState<string | null>(null),
    [over, aim] = React.useState<string | null>(null),
    root = React.useRef<HTMLDivElement>(null),
    refocus = React.useRef<string | null>(null)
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
    if (cards.find((c) => c.id === id)?.column !== to) onMove?.(id, to)
  }
  return (
    <div ref={root} className="ih-board" role="group" aria-label={label}>
      <div style={{ '--n': columns.length } as React.CSSProperties}>
        {columns.map((k, i) => {
          const own = cards.filter((c) => c.column === k.id),
            tone = k.tone ?? 'muted'
          return (
            <section
              key={k.id}
              aria-label={k.label}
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
              <h2>
                <span className={`ih-${tone}`}>
                  <Icon name={k.icon ?? toneIcon[tone]} size={15} />
                </span>
                <span className={tone === 'muted' ? undefined : `ih-${tone}`}>{k.label}</span>
                <i>{own.length}</i>
                {k.aside !== undefined && <i className="ih-node__end">{k.aside}</i>}
              </h2>
              {own.length ? (
                <ul>
                  {own.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        data-card={c.id}
                        draggable={!!onMove}
                        className={cx('ih-card', held === c.id && 'ih-card--held')}
                        aria-pressed={c.id === selected}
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
                          refocus.current = c.id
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
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{empty ?? labels.nothing}</p>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
