import * as React from 'react'

import type { IconName } from '../icons'
import { announce } from '../lib/announce'
import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { revealFocused } from '../lib/in-view'
import { isShortcut } from '../lib/keys'
import { useLabels } from '../lib/labels'
import { useHeading } from '../lib/level'
import { lookOf, type Tone } from '../lib/tone'
import { Avatar } from './avatar'
import { Icon } from './icon'
import { Menu } from './menu'

/** A step of the board. */
export interface BoardColumn {
  /** What `column` of a card points to. */
  id: string
  /** The name of the step, in one or two words: it is cut when the column is too narrow. */
  label: string
  /** Colored only when the step means something: blocked, ready. */
  tone?: Tone
  /** Replaces the icon of the tone. */
  icon?: IconName
  /** On the right of the name: a total, a limit. */
  aside?: React.ReactNode
}

/** A card: a ticket, a task. */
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
  /**
   * A card goes to another column: dragged, with the arrow keys, or from its Move menu. The app then
   * changes its `column`.
   */
  onMove?: (id: string, column: string) => void
  /** The text of a column without cards. "Nothing here" by default. */
  empty?: string
}

/**
 * Says each move that the reader asked for, once it is made. The app makes it, maybe after its server
 * answered, maybe never.
 */
function useSaidMoves(cards: BoardCard[]): (card: BoardCard, to: BoardColumn) => void {
  const { movedTo } = useLabels()
  /** By the id of the card: the column it was in, and the one it should reach. */
  const asked = React.useRef(new Map<string, { from: string; to: BoardColumn }>())

  React.useEffect(() => {
    for (const [id, { from, to }] of asked.current) {
      const column = cards.find((card) => card.id === id)?.column
      // Not moved yet, or not at all.
      if (column === from) continue
      asked.current.delete(id)
      // Unless the card is gone, or someone else took it elsewhere.
      if (column === to.id) announce(`${movedTo} ${to.label}`)
    }
  })

  return (card, to) => asked.current.set(card.id, { from: card.column, to })
}

/** What goes on the place of a card, for `useKeptFocus`. */
type FocusHandlers = Pick<React.ComponentProps<'li'>, 'onFocus' | 'onBlur'>

/**
 * Keeps the focus on its card when it changes column, whoever moves it. There, the card is another
 * element: the focus was lost with the first one.
 */
function useKeptFocus(board: React.RefObject<HTMLElement | null>): (id: string) => FocusHandlers {
  /** The id of the card that has the focus, itself or its menu. */
  const focused = React.useRef<string | null>(null)

  React.useEffect(() => {
    const id = focused.current
    if (id === null || document.activeElement !== document.body) return
    // Set again by the focus, if the card is still on the board.
    focused.current = null
    board.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`)?.focus()
  })

  return (id) => ({
    onFocus: () => {
      focused.current = id
    },
    onBlur: (e) => {
      // When the reader goes to another window, the card keeps the focus of this one.
      if (e.target !== document.activeElement) focused.current = null
    },
  })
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
  const baseId = React.useId()
  const board = React.useRef<HTMLDivElement>(null)
  const say = useSaidMoves(cards)
  const keepFocus = useKeptFocus(board)
  /** The card being dragged, as it was when it was taken, and the index of the column it is over. */
  const [dragged, setDragged] = React.useState<BoardCard | null>(null)
  const [over, setOver] = React.useState<number | null>(null)

  const endDrag = () => {
    setDragged(null)
    setOver(null)
  }
  // Moved by the app meanwhile, the card is another element: the browser never says that the drag of
  // the first one is over.
  if (dragged && cards.find(({ id }) => id === dragged.id)?.column !== dragged.column) endDrag()
  const move = (card: BoardCard, to: BoardColumn) => {
    if (to.id === card.column) return
    say(card, to)
    onMove?.(card.id, to.id)
  }

  return (
    <div
      ref={board}
      className="ih-board"
      role="group"
      aria-label={label}
      onFocus={revealFocused}
      onDragLeave={(e) => {
        // Out of the board, and not to something else inside it. Safari does not say where to: the
        // column stays lit there.
        const to = e.relatedTarget as Node | null
        if (to && !e.currentTarget.contains(to)) setOver(null)
      }}
    >
      <div style={{ '--ih-columns': columns.length } as React.CSSProperties}>
        {columns.map((column, i) => {
          const { tone, icon } = lookOf(column)
          const held = cards.filter((card) => card.column === column.id)
          const nameId = `${baseId}-${i}`
          return (
            <div
              key={column.id}
              role="group"
              aria-labelledby={nameId}
              className={cx('ih-board__col', over === i && 'ih-board__col--over')}
              onDragOver={(e) => {
                // Something else is dragged over: a file, a card of another board.
                if (dragged === null) return
                // Without it, the browser refuses the drop.
                e.preventDefault()
                setOver(i)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (dragged) move(dragged, column)
                endDrag()
              }}
            >
              <Heading className="ih-board__name">
                <span className={`ih-${tone}`}>
                  <Icon name={icon} size={15} />
                </span>
                <span
                  id={nameId}
                  className={cx('ih-board__label', tone !== 'muted' && `ih-${tone}`)}
                >
                  {column.label}
                </span>
                <i>{held.length}</i>
                {hasContent(column.aside) && <i className="ih-node__end">{column.aside}</i>}
              </Heading>
              {held.length > 0 ? (
                <ul role="list">
                  {held.map((card) => (
                    <CardPlace
                      key={card.id}
                      card={card}
                      columns={columns}
                      at={i}
                      pressed={onSelect && card.id === selected}
                      dragged={card.id === dragged?.id}
                      focusHandlers={keepFocus(card.id)}
                      onSelect={() => onSelect?.(card.id)}
                      onMove={onMove && ((to) => move(card, to))}
                      onDragStart={() => setDragged(card)}
                      onDragEnd={endDrag}
                    />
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

interface CardPlaceProps {
  card: BoardCard
  columns: BoardColumn[]
  /** The index of its column. */
  at: number
  /** Selected or not. Undefined when cards are not to be selected. */
  pressed: boolean | undefined
  dragged: boolean
  /** Tell which card has the focus. */
  focusHandlers: FocusHandlers
  onSelect: () => void
  /** Undefined when cards do not move. */
  onMove: ((to: BoardColumn) => void) | undefined
  onDragStart: () => void
  onDragEnd: () => void
}

/** A card in its column, with the three ways to move it: dragging, the arrow keys and a menu. */
function CardPlace({
  card,
  columns,
  at,
  pressed,
  dragged,
  focusHandlers,
  onSelect,
  onMove,
  onDragStart,
  onDragEnd,
}: CardPlaceProps) {
  const labels = useLabels()
  return (
    <li className="ih-card-place" {...focusHandlers}>
      <button
        type="button"
        data-card={card.id}
        draggable={Boolean(onMove)}
        className={cx('ih-card', dragged && 'ih-card--held')}
        aria-pressed={pressed}
        onClick={onSelect}
        onDragStart={(e) => {
          // Firefox only drags what carries data.
          e.dataTransfer.setData('text/plain', card.id)
          e.dataTransfer.effectAllowed = 'move'
          onDragStart()
        }}
        onDragEnd={onDragEnd}
        onKeyDown={(e) => {
          const to = { ArrowLeft: columns[at - 1], ArrowRight: columns[at + 1] }[e.key]
          if (!to || !onMove || isShortcut(e)) return
          e.preventDefault()
          onMove(to)
        }}
      >
        <CardContent card={card} />
      </button>
      {onMove && (
        <div className="ih-card__move">
          <Menu
            label={`${labels.move} ${card.title}`}
            size="small"
            variant="ghost"
            items={columns.map((to, i) => ({
              label: to.label,
              icon: lookOf(to).icon,
              disabled: i === at,
              // The arrow key that does the same thing.
              shortcut: { [at - 1]: '←', [at + 1]: '→' }[i],
              onSelect: () => onMove(to),
            }))}
          />
        </div>
      )}
    </li>
  )
}

/** What is written on a card: its number, its title, who is on it and what blocks it. */
function CardContent({ card }: { card: BoardCard }) {
  const { icon, code, aside, title, who, note, noteTone } = card
  return (
    <>
      {(code || icon || hasContent(aside)) && (
        <span className="ih-card__top">
          {icon && <Icon name={icon} size={13} />}
          {code && <span>{code}</span>}
          {hasContent(aside) && <span className="ih-node__end">{aside}</span>}
        </span>
      )}
      <span className="ih-card__title">{title}</span>
      {(who !== undefined || hasContent(note)) && (
        <span className="ih-card__foot">
          {who !== undefined && <Avatar name={who} />}
          {hasContent(note) && <span className={`ih-${noteTone ?? 'muted'}`}>{note}</span>}
        </span>
      )}
    </>
  )
}
