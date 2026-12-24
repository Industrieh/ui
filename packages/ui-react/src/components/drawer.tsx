import * as React from 'react'

import { cx } from '../lib/cx'
import { topDialog } from '../lib/dialogs'
import { hasContent } from '../lib/has-content'
import { closeOnEscape } from '../lib/keys'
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
  const drawer = React.useRef<HTMLElement>(null)
  const titleId = React.useId()
  const over = open && !inline
  const returnFocus = useReturnFocus(over)
  const onEscape = (e: React.KeyboardEvent | KeyboardEvent) => {
    // A dialog above it takes the key first, even one that was opened from here.
    const dialog = topDialog()
    if (!dialog || dialog.contains(drawer.current)) closeOnEscape(e, onClose)
  }
  const onEscapeInPage = React.useEffectEvent(onEscape)

  React.useEffect(() => {
    if (!over) return
    // Without scrolling: the page behind stays where it was.
    drawer.current?.focus({ preventScroll: true })
    // The page behind still works, and the focus can go under the drawer: Escape uncovers it.
    const onKeyDown = (e: KeyboardEvent) => onEscapeInPage(e)
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [over])

  if (!open) return null
  return (
    <aside
      ref={drawer}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={cx('ih-drawer', inline && 'ih-drawer--inline')}
      {...returnFocus}
      onKeyDown={onEscape}
    >
      <div className="ih-box__head">
        <h2 id={titleId}>{title}</h2>
        <Button
          variant="ghost"
          size="small"
          icon="close"
          label={labels.close}
          onClick={() => onClose()}
        />
      </div>
      <div className="ih-drawer__body">
        <LevelContext value={2}>{children}</LevelContext>
      </div>
      {hasContent(footer) && <div className="ih-box__foot">{footer}</div>}
    </aside>
  )
}
