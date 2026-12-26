import * as React from 'react'

import { cx } from '../lib/cx'
import { topDialog } from '../lib/dialogs'
import { giveFocus, holdsFocus, useReturnFocus } from '../lib/focus'
import { hasContent } from '../lib/has-content'
import { closeOnEscape } from '../lib/keys'
import { useLabels } from '../lib/labels'
import { LevelContext } from '../lib/level'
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
export function Drawer({ open, ...panel }: DrawerProps): React.JSX.Element | null {
  return open ? <Panel {...panel} /> : null
}

/** What is open. It leaves as a whole, so it can still see that the focus is in a frame inside. */
function Panel({ onClose, title, children, footer, inline }: Omit<DrawerProps, 'open'>) {
  const labels = useLabels()
  const drawer = React.useRef<HTMLElement>(null)
  const titleId = React.useId()
  const returnFocus = useReturnFocus()
  const onEscape = (e: React.KeyboardEvent | KeyboardEvent) => {
    // A dialog above it takes the key first, even one that was opened from here.
    const dialog = topDialog()
    if (!dialog || dialog.contains(drawer.current)) closeOnEscape(e, onClose)
  }
  const onEscapeInPage = React.useEffectEvent(onEscape)

  React.useEffect(() => {
    if (inline) return
    // The reader may be in it already: when the window gets narrow, the app can take `inline` off.
    if (drawer.current && !holdsFocus(drawer.current)) giveFocus(drawer.current)
    // The page behind still works, and the focus can go under the drawer: Escape uncovers it.
    const onKeyDown = (e: KeyboardEvent) => onEscapeInPage(e)
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [inline])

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
