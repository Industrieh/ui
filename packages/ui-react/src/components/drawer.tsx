import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { LevelContext } from '../lib/level'
import { useReturnFocus } from '../lib/return-focus'
import { Button } from './button'

export interface DrawerProps {
  /** Shown or not. The app holds it. */
  open: boolean
  /** The close button, or Escape wherever the focus is. Set `open` to false here. */
  onClose: () => void
  /** The name of the item. */
  title: React.ReactNode
  /** Its details. Settings go in `Setting` rows. */
  children: React.ReactNode
  /** Stays at the bottom: the actions on the item. */
  footer?: React.ReactNode
  /** Rendered in the page instead of above it, for previews. */
  inline?: boolean
}

/** The details of an item, on the right, without leaving the page. Nothing behind it is blocked. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  inline,
}: DrawerProps): React.JSX.Element | null {
  const labels = useLabels()
  const ref = React.useRef<HTMLElement>(null)
  const id = React.useId()
  const over = open && !inline
  const back = useReturnFocus(over)
  const close = React.useEffectEvent(onClose)
  React.useEffect(() => {
    if (!over) return
    // Without scrolling: the page behind stays where it was.
    ref.current?.focus({ preventScroll: true })
    // The page behind still works, and the focus can go under the drawer: Escape uncovers it.
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]'))
        close()
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [over])
  if (!open) return null
  return (
    <aside
      ref={ref}
      tabIndex={-1}
      aria-labelledby={id}
      className={cx('ih-drawer', inline && 'ih-drawer--inline')}
      {...(over ? back : {})}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      <div className="ih-box__head">
        <h2 id={id}>{title}</h2>
        <Button variant="ghost" size="small" icon="close" label={labels.close} onClick={onClose} />
      </div>
      <div className="ih-drawer__body">
        <LevelContext value={2}>{children}</LevelContext>
      </div>
      {footer && <div className="ih-box__foot">{footer}</div>}
    </aside>
  )
}
