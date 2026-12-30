import * as React from 'react'

import { announce } from '../lib/announce'
import { cx } from '../lib/cx'
import { holdsFocus } from '../lib/focus'
import { useFormat } from '../lib/format'
import { hasContent } from '../lib/has-content'
import { isShortcut } from '../lib/keys'
import { useLabels } from '../lib/labels'
import { clamp } from '../lib/number'
import { Button } from './button'
import { Icon } from './icon'

/** A row of a SortableList. */
export interface SortableItem {
  /** Unique in the list. */
  id: string
  /** Its name, said each time that it moves. */
  title: string
  /** A second line, in gray. */
  detail?: React.ReactNode
}

export interface SortableListProps {
  /** What is put in order, for screen readers. */
  label: string
  /** The rows, in their order. The app holds it. Without any, nothing is shown. */
  items: SortableItem[]
  /**
   * Every id, in the new order: a row was dragged, or moved with its buttons or with the arrow keys.
   * The app then changes the order of `items`.
   */
  onReorder: (ids: string[]) => void
}

/** The row in hand. */
interface Dragged {
  id: string
  /** Its place in the list, and the one that it would take. */
  from: number
  to: number
  /** How far it is from its place, in pixels. */
  far: number
  height: number
}

/** The moves that the reader asked for: from which place to which one, by the id of the row. */
type AskedMoves = Map<string, { from: number; to: number }>

/** The same list, with this item at another place. */
function moved<T>(list: T[], from: number, to: number): T[] {
  const rest = list.toSpliced(from, 1)
  return rest.toSpliced(to, 0, ...list.slice(from, from + 1))
}

/** Rows to put in order: by dragging, with two buttons on each one, or with the arrow keys. */
export function SortableList({
  label,
  items,
  onReorder,
}: SortableListProps): React.JSX.Element | null {
  const { number } = useFormat()
  const list = React.useRef<HTMLOListElement>(null)
  const ids = items.map((item) => item.id)
  const asked = React.useRef<AskedMoves>(new Map())
  useSaidRanks(asked, items, list)

  const move = (from: number, to: number) => {
    const id = ids[from]
    if (id === undefined || to === from || to < 0 || to >= ids.length) return
    asked.current.set(id, { from, to })
    onReorder(moved(ids, from, to))
  }
  const { dragged, grip } = useDrag(list, ids, move)

  if (items.length === 0) return null
  // Alone, there is nothing to put in order.
  const isMovable = items.length > 1
  return (
    <ol ref={list} aria-label={label} className={cx('ih-sort', dragged && 'ih-sort--held')}>
      {items.map(({ id, title, detail }, i) => {
        const place = placeOf(i, dragged)
        return (
          <li
            key={id}
            className={cx('ih-sort__row', id === dragged?.id && 'ih-sort__row--held')}
            style={place.far ? { translate: `0 ${place.far}px` } : undefined}
          >
            {isMovable && (
              <span aria-hidden className="ih-sort__grip" {...grip(i)}>
                <Icon name="grip" />
              </span>
            )}
            <span className="ih-sort__rank">{number(place.rank + 1)}</span>
            <div className="ih-sort__text">
              <div className="ih-sort__title">{title}</div>
              {hasContent(detail) && <div className="ih-sort__detail">{detail}</div>}
            </div>
            {isMovable && (
              <Moves title={title} at={i} last={ids.length - 1} onMove={(to) => move(i, to)} />
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** While another row is in hand, the ones that it passed make room for it. */
function placeOf(at: number, dragged: Dragged | null): { rank: number; far: number } {
  if (!dragged) return { rank: at, far: 0 }
  const { from, to, far, height } = dragged
  if (at === from) return { rank: to, far }
  if (at > from && at <= to) return { rank: at - 1, far: -height }
  if (at < from && at >= to) return { rank: at + 1, far: height }
  return { rank: at, far: 0 }
}

interface MovesProps {
  title: string
  at: number
  last: number
  onMove: (to: number) => void
}

/** The two buttons of a row. The arrow keys do the same from both. */
function Moves({ title, at, last, onMove }: MovesProps) {
  const labels = useLabels()
  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowUp: at - 1, ArrowDown: at + 1 }[e.key]
    if (to === undefined || isShortcut(e)) return
    // The page would scroll, even at the end of the list.
    e.preventDefault()
    onMove(to)
  }
  const shared = { variant: 'ghost', size: 'small', onKeyDown } as const
  return (
    <div className="ih-sort__moves">
      <Button
        {...shared}
        icon="arrow-up"
        label={`${labels.moveUp}, ${title}`}
        aria-disabled={at === 0}
        onClick={() => onMove(at - 1)}
      />
      <Button
        {...shared}
        icon="arrow-down"
        label={`${labels.moveDown}, ${title}`}
        aria-disabled={at === last}
        onClick={() => onMove(at + 1)}
      />
    </div>
  )
}

/**
 * Says the new rank of each row that the reader moved, once it is there: the app makes the move, maybe
 * after its server answered, maybe never. The focus stays on the button, and its row stays in sight.
 */
function useSaidRanks(
  asked: React.RefObject<AskedMoves>,
  items: SortableItem[],
  list: React.RefObject<HTMLOListElement | null>,
): void {
  const { nowAt, outOf } = useLabels()
  const { number } = useFormat()
  React.useEffect(() => {
    for (const [id, { from, to }] of asked.current) {
      const at = items.findIndex((item) => item.id === id)
      // Not moved yet, or not at all.
      if (at === from) continue
      asked.current.delete(id)
      const item = items[at]
      // Gone meanwhile, or someone else took it elsewhere.
      if (!item || at !== to) continue
      announce(`${item.title}, ${nowAt} ${number(at + 1)} ${outOf} ${number(items.length)}`)
      const row = list.current?.children[at]
      if (row && holdsFocus(row))
        document.activeElement?.scrollIntoView?.({ behavior: 'instant', block: 'nearest' })
    }
  })
}

/** Where each row was when one was taken, from the top of the list. */
interface Start {
  /** Where the pointer was. */
  at: number
  rows: { top: number; height: number }[]
}

interface Drag {
  dragged: Dragged | null
  /** What goes on the handle of a row. */
  grip: (
    at: number,
  ) => Pick<
    React.ComponentProps<'span'>,
    'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
  >
}

/**
 * Dragging with a mouse, a pen or a finger. Not the one of the browser, as on a Board: a phone only
 * starts it after a long press, or never.
 */
function useDrag(
  list: React.RefObject<HTMLOListElement | null>,
  ids: string[],
  onDrop: (from: number, to: number) => void,
): Drag {
  const [dragged, setDragged] = React.useState<Dragged | null>(null)
  const start = React.useRef<Start | null>(null)
  // The list changed meanwhile: what was in hand is no longer there.
  if (dragged && ids[dragged.from] !== dragged.id) setDragged(null)

  /** From the top of the list, which moves when the page scrolls. */
  const inList = (y: number) => y - (list.current?.getBoundingClientRect().top ?? 0)

  const take = (e: React.PointerEvent, from: number) => {
    const id = ids[from]
    if (e.button !== 0 || !list.current || id === undefined) return
    try {
      // Out of the handle, the row still follows.
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Already released, or made up by the test of an app.
    }
    const rows = [...list.current.children].map((row) => {
      const { top, height } = row.getBoundingClientRect()
      return { top: inList(top), height }
    })
    start.current = { at: inList(e.clientY), rows }
    setDragged({ id, from, to: from, far: 0, height: rows[from]?.height ?? 0 })
  }
  const follow = (e: React.PointerEvent) => {
    const { rows, at } = start.current ?? { rows: [], at: 0 }
    const [own, last] = [dragged && rows[dragged.from], rows.at(-1)]
    if (!dragged || !own || !last) return
    const far = clamp(
      inList(e.clientY) - at,
      -own.top,
      last.top + last.height - own.top - own.height,
    )
    // Past the middle of a row, it takes its place. With its edge: with its own middle, a row could
    // never go after a taller one at the end of the list.
    const top = own.top + far
    const isPassed = (row: Start['rows'][number], i: number) => {
      const middle = row.top + row.height / 2
      return i > dragged.from ? top + own.height > middle : top < middle
    }
    const above = rows.slice(0, dragged.from).filter(isPassed).length
    const below = rows.filter((row, i) => i > dragged.from && isPassed(row, i)).length
    const to = dragged.from + below - above
    setDragged({ ...dragged, far, to })
    // At the edge of the window, the next row comes in sight.
    if (to !== dragged.to)
      list.current?.children[to]?.scrollIntoView?.({ behavior: 'instant', block: 'nearest' })
  }
  return {
    dragged,
    grip: (at) => ({
      onPointerDown: (e) => take(e, at),
      onPointerMove: follow,
      onPointerUp: () => {
        if (!dragged) return
        setDragged(null)
        onDrop(dragged.from, dragged.to)
      },
      // The browser took it back, to scroll for example.
      onPointerCancel: () => setDragged(null),
    }),
  }
}
