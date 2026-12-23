import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { useValue } from '../lib/use-value'
import { Counter } from './counter'
import { Icon } from './icon'

export interface TabsProps {
  /** The name of the group, for screen readers. */
  label: string
  /** The tabs, in display order. */
  items: {
    /** Unique in the tabs. Given to `onChange`. */
    id: string
    /** One or two words. */
    label: string
    /** Before the name. */
    icon?: IconName
    /** A number after the name. Zero is not shown. */
    count?: number
    /** Shown when the tab is on. It leaves the page with it. */
    content: React.ReactNode
  }[]
  /** The id of the current tab, when the app holds it. */
  value?: string
  /** The tab shown at first. The first one by default. */
  defaultValue?: string
  /** The id of the new tab. */
  onChange?: (id: string) => void
  /** The tabs become the header of a flush box. */
  boxed?: boolean
}
/** Contents of the same level, one visible at a time. */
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
