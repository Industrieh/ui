import * as React from 'react'

import { AboveContext } from '../lib/above'
import { showDialog } from '../lib/dialogs'
import { giveFocus, noteOpener, useReturnFocus } from '../lib/focus'
import { hasContent } from '../lib/has-content'
import { useLabels } from '../lib/labels'
import { LevelContext } from '../lib/level'
import { Button } from './button'

export interface DialogProps {
  /** Shown or not. The app holds it. */
  open: boolean
  /** Escape, or the close button. Set `open` to false here. */
  onClose: () => void
  /** The question, with the name of what is at stake: "Delete shop?" */
  title: string
  /** The buttons, the one that repeats the verb last. The first one gets the focus. */
  actions: React.ReactNode
  /** What will be lost, in one or two sentences. */
  children?: React.ReactNode
  /** Rendered in the page instead of above it, for previews. */
  inline?: boolean
}

/** A decision that blocks what comes next. */
export function Dialog({
  open,
  onClose,
  title,
  actions,
  children,
  inline,
}: DialogProps): React.JSX.Element | null {
  const labels = useLabels()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const buttons = React.useRef<HTMLDivElement>(null)
  const [above, setAbove] = React.useState<HTMLElement | null>(null)
  const titleId = React.useId()
  const textId = `${titleId}-text`
  const explained = hasContent(children)

  React.useLayoutEffect(() => {
    const element = dialog.current
    if (!element || !open) return
    noteOpener(element)
    const close = showDialog(element)
    // The first button, the one that keeps everything: Enter pressed too fast deletes nothing.
    giveFocus(buttons.current?.querySelector('button, a[href]'), true)
    // Even when the app stops rendering it: nothing behind it takes the focus until it is closed.
    return close
  }, [open])
  // After the effect above, which closes it. The browser gives the focus back by itself, but not when
  // it was on something that is gone since: the row of a menu, a card that moved.
  const { onFocus } = useReturnFocus(open && !inline)

  const shared = {
    role: 'alertdialog',
    'aria-labelledby': titleId,
    'aria-describedby': explained ? textId : undefined,
    className: 'ih-box ih-dialog',
    children: (
      <AboveContext value={above}>
        <div className="ih-box__head">
          <h2 id={titleId}>{title}</h2>
          <Button variant="ghost" icon="close" label={labels.close} onClick={() => onClose()} />
        </div>
        {explained && (
          <div id={textId} className="ih-box__body">
            <LevelContext value={2}>{children}</LevelContext>
          </div>
        )}
        <div ref={buttons} className="ih-box__foot ih-box__foot--end">
          {actions}
        </div>
        {!inline && <div ref={setAbove} className="ih-dialog__above" />}
      </AboveContext>
    ),
  }
  if (inline) return open ? <div {...shared} /> : null
  return (
    <dialog
      ref={dialog}
      {...shared}
      // Without `onBlur`: a click on its text takes the focus from its buttons, and nobody left.
      onFocus={onFocus}
      // Escape asks, and `open` decides.
      onCancel={(e) => {
        // A field for files has a `cancel` of its own, which comes through here.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      // A second Escape closes it whatever the app says: it is told.
      onClose={() => {
        if (open && !dialog.current?.open) onClose()
      }}
    />
  )
}
