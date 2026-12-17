import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { useValue } from '../lib/use-value'
import { Counter } from './counter'
import { Icon } from './icon'

export interface TabsProps {
  label: string
  items: { id: string; label: string; icon?: IconName; count?: number; content: React.ReactNode }[]
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
  /** Les onglets deviennent l'en-tête d'un bloc flush. */
  boxed?: boolean
}
export function Tabs({
  label,
  items,
  value,
  defaultValue,
  onChange,
  boxed,
}: TabsProps): React.JSX.Element {
  const [cur, set] = useValue(value, defaultValue ?? items[0].id, onChange),
    base = React.useId(),
    ref = React.useRef<HTMLDivElement>(null)
  const key = (e: React.KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!k) return
    const n = (items.findIndex((t) => t.id === cur) + k + items.length) % items.length
    set(items[n].id)
    ;(ref.current?.children[n] as HTMLElement | undefined)?.focus()
  }
  const it = items.find((t) => t.id === cur)
  return (
    <div className={boxed ? 'ih-box' : undefined}>
      <div
        ref={ref}
        className={cx('ih-nav', boxed ? 'ih-nav--box' : 'ih-nav--tabs')}
        role="tablist"
        aria-label={label}
        onKeyDown={key}
      >
        {items.map((t) => (
          <button
            key={t.id}
            id={`${base}-${t.id}`}
            type="button"
            role="tab"
            aria-selected={t.id === cur}
            aria-controls={`${base}-p`}
            tabIndex={t.id === cur ? 0 : -1}
            onClick={() => set(t.id)}
          >
            {t.icon && <Icon name={t.icon} />}
            {t.label}
            {t.count ? <Counter>{t.count}</Counter> : null}
          </button>
        ))}
      </div>
      <div
        id={`${base}-p`}
        role="tabpanel"
        aria-labelledby={`${base}-${cur}`}
        className={boxed ? undefined : 'ih-tabpanel'}
      >
        {it?.content}
      </div>
    </div>
  )
}
