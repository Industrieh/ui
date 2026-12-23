import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { useCurrentInView } from '../lib/in-view'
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

const REACHED = 'a[href],button:not(:disabled),input:not(:disabled),select,textarea,[tabindex="0"]'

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
    ref = React.useRef<HTMLDivElement>(null),
    panel = React.useRef<HTMLDivElement>(null)
  useCurrentInView(
    ref,
    items.findIndex((t) => t.id === cur),
  )
  // With nothing to reach inside, Tab goes to the content itself, to read it and to scroll it.
  const [bare, setBare] = React.useState(false)
  // What the panel holds changes with the tab.
  // oxlint-disable-next-line react/exhaustive-effect-dependencies
  React.useEffect(() => setBare(!panel.current?.querySelector(REACHED)), [items, cur])
  const key = (e: React.KeyboardEvent) => {
    const at = items.findIndex((t) => t.id === cur),
      last = items.length - 1
    const n = {
      ArrowRight: at === last ? 0 : at + 1,
      ArrowLeft: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (n === undefined) return
    e.preventDefault()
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
        ref={panel}
        id={`${base}-p`}
        role="tabpanel"
        tabIndex={bare ? 0 : undefined}
        aria-labelledby={`${base}-${cur}`}
        className={boxed ? undefined : 'ih-tabpanel'}
      >
        {it?.content}
      </div>
    </div>
  )
}
