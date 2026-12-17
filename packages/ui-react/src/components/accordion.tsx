import * as React from 'react'

import { useValue } from '../lib/use-value'

export interface AccordionProps {
  items: {
    id: string
    title: React.ReactNode
    detail?: React.ReactNode
    aside?: React.ReactNode
    content: React.ReactNode
  }[]
  value?: string | null
  defaultValue?: string | null
  onChange?: (id: string | null) => void
}

/** Une liste dont une ligne s'ouvre à la fois, pour agir sans changer d'écran. */
export function Accordion({
  items,
  value,
  defaultValue = null,
  onChange,
}: AccordionProps): React.JSX.Element {
  const [cur, set] = useValue<string | null>(value, defaultValue, onChange),
    base = React.useId()
  return (
    <ul className="ih-accordion">
      {items.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            aria-expanded={t.id === cur}
            aria-controls={`${base}-${t.id}`}
            onClick={() => set(t.id === cur ? null : t.id)}
          >
            <span className="ih-accordion__title">{t.title}</span>
            {t.aside !== undefined && <span className="ih-accordion__aside">{t.aside}</span>}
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
