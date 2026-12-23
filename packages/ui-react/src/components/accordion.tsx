import * as React from 'react'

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
  const [cur, set] = useValue<string | null>(value, defaultValue, onChange),
    base = React.useId()
  return (
    <ul role="list" className="ih-accordion">
      {items.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            aria-expanded={t.id === cur}
            aria-controls={`${base}-${t.id}`}
            onClick={() => set(t.id === cur ? null : t.id)}
          >
            <span className="ih-accordion__title">{t.title}</span>
            <span className="ih-accordion__aside">{t.aside}</span>
            <span className="ih-accordion__mark">
              <Icon name="chevron-down" />
            </span>
            {t.detail && <span className="ih-accordion__detail">{t.detail}</span>}
          </button>
          <div id={`${base}-${t.id}`} hidden={t.id !== cur} className="ih-accordion__body">
            {t.id === cur && t.content}
          </div>
        </li>
      ))}
    </ul>
  )
}
