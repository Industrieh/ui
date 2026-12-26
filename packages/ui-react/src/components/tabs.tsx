import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { useKeptFocus } from '../lib/focus'
import { revealFocused, useCurrentInView } from '../lib/in-view'
import { isShortcut } from '../lib/keys'
import { useValue } from '../lib/use-value'
import { Counter } from './counter'
import { Icon } from './icon'

export interface TabsProps {
  /** The name of the group, for screen readers. */
  label: string
  /** The tabs, in display order. Without any, nothing is shown. */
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
  /** The id of the current tab, when the app holds it. The first one when it is not in the list. */
  value?: string
  /** The tab shown at first. The first one by default. */
  defaultValue?: string
  /** The id of the new tab. */
  onChange?: (id: string) => void
  /** The tabs become the header of a flush box. */
  boxed?: boolean
}

/** What the Tab key stops on. */
const REACHED =
  ':is(a[href], button, input, select, textarea, summary, [tabindex="0"]):not(:disabled)'

/** Contents of the same level, one visible at a time. */
export function Tabs({
  label,
  items,
  value,
  defaultValue,
  onChange,
  boxed,
}: TabsProps): React.JSX.Element | null {
  const [wanted, setWanted] = useValue(value, defaultValue ?? items[0]?.id, onChange)
  const baseId = React.useId()
  const row = React.useRef<HTMLDivElement>(null)
  const panel = React.useRef<HTMLDivElement>(null)

  // When the current tab is gone, the first one is on.
  const at = Math.max(
    0,
    items.findIndex((item) => item.id === wanted),
  )
  const current = items[at]
  useCurrentInView(row, at)
  // When the tab leaves or changes from its own content, the one that is on takes the focus.
  const keepFocus = useKeptFocus(
    items.map((item) => item.id),
    (id) => (id === current?.id ? null : row.current?.children[at]),
  )

  // With nothing to reach inside, Tab goes to the content itself, to read it and to scroll it.
  const [bare, setBare] = React.useState(false)
  // What the panel holds changes with the tab.
  // oxlint-disable-next-line react/exhaustive-effect-dependencies
  React.useEffect(() => setBare(!panel.current?.querySelector(REACHED)), [items, at])

  if (!current) return null

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = items.length - 1
    const next = {
      ArrowRight: at === last ? 0 : at + 1,
      ArrowLeft: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    }[e.key]
    if (next === undefined || isShortcut(e)) return
    const item = items[next]
    if (!item) return
    e.preventDefault()
    setWanted(item.id)
    row.current?.querySelectorAll('button')[next]?.focus()
  }

  // From its place, not from its own id: a space in it would point to two elements.
  const tabId = (index: number) => `${baseId}-${index}`
  const panelId = `${baseId}-panel`
  return (
    <div className={boxed ? 'ih-box' : undefined}>
      <div
        ref={row}
        className={cx('ih-nav', boxed ? 'ih-nav--box' : 'ih-nav--tabs')}
        role="tablist"
        aria-label={label}
        onFocus={revealFocused}
        onKeyDown={onKeyDown}
      >
        {items.map((item, i) => (
          <button
            key={item.id}
            {...keepFocus(item.id)}
            id={tabId(i)}
            type="button"
            role="tab"
            aria-selected={i === at}
            aria-controls={panelId}
            tabIndex={i === at ? 0 : -1}
            onClick={() => setWanted(item.id)}
          >
            {item.icon && <Icon name={item.icon} />}
            {item.label}
            {item.count ? <Counter>{item.count}</Counter> : null}
          </button>
        ))}
      </div>
      <div
        ref={panel}
        {...keepFocus(current.id)}
        id={panelId}
        role="tabpanel"
        tabIndex={bare ? 0 : undefined}
        aria-labelledby={tabId(at)}
        className={boxed ? undefined : 'ih-tabpanel'}
      >
        {/* With a key: what is typed in a tab would show in the next one, when both hold a field. */}
        <React.Fragment key={current.id}>{current.content}</React.Fragment>
      </div>
    </div>
  )
}
