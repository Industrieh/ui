import * as React from 'react'

import { useKeptFocus } from '../lib/focus'
import { hasContent } from '../lib/has-content'
import { useValue } from '../lib/use-value'
import { Icon } from './icon'

export interface AccordionProps {
  /** The rows, in display order. */
  items: {
    /** Unique in the list. */
    id: string
    /** What the row is about, always visible. */
    title: React.ReactNode
    /** A second line, in gray, below the title. */
    detail?: React.ReactNode
    /** On the right of the title: a number, a date. */
    aside?: React.ReactNode
    /** Shown when the row is open. It leaves the page when the row closes. */
    content: React.ReactNode
  }[]
  /** The id of the open row, when the app holds it. `null`: every row is closed. */
  value?: string | null
  /** The row open at first, when the component keeps the state itself. */
  defaultValue?: string | null
  /** The id of the row that opens, or `null` when it closes. */
  onChange?: (id: string | null) => void
}

/** A list where one row opens at a time, to act without changing screens. */
export function Accordion({
  items,
  value,
  defaultValue = null,
  onChange,
}: AccordionProps): React.JSX.Element {
  const [openId, setOpenId] = useValue<string | null>(value, defaultValue, onChange)
  const baseId = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  // When a row closes from its own content, its button takes the focus. When it leaves, the next one.
  const keepFocus = useKeptFocus(
    items.map((item) => item.id),
    (id, place) => {
      const stays = id === openId && items[place]?.id === id
      return stays ? null : list.current?.children[place]?.querySelector('button')
    },
  )
  return (
    <ul ref={list} role="list" className="ih-accordion">
      {items.map((item, i) => {
        const open = item.id === openId
        // From its place, not from its own id: a space in it would point to two elements.
        const bodyId = `${baseId}-${i}`
        return (
          <li key={item.id} {...keepFocus(item.id)}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => setOpenId(open ? null : item.id)}
            >
              <span className="ih-accordion__title">{item.title}</span>
              {/* Even empty: it keeps the mark on the right. */}
              <span className="ih-accordion__aside">{item.aside}</span>
              <span className="ih-accordion__mark">
                <Icon name="chevron-down" />
              </span>
              {hasContent(item.detail) && (
                <span className="ih-accordion__detail">{item.detail}</span>
              )}
            </button>
            <div id={bodyId} hidden={!open} className="ih-accordion__body">
              {open && item.content}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
