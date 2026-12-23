import * as React from 'react'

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
}: DialogProps): React.JSX.Element {
  const labels = useLabels()
  const ref = React.useRef<HTMLDialogElement>(null),
    foot = React.useRef<HTMLDivElement>(null),
    id = React.useId()
  React.useLayoutEffect(() => {
    const d = ref.current
    if (!d || !open) return
    d.showModal()
    // The first button, the one that keeps everything: Enter pressed too fast deletes nothing.
    foot.current?.querySelector<HTMLElement>('button, a[href]')?.focus()
    // The browser gives the focus back to where it was, even when the app stops rendering it.
    return () => d.close()
  }, [open])
  const inner = (
    <>
      <div className="ih-box__head">
        <h2 id={id}>{title}</h2>
        <Button variant="ghost" icon="close" label={labels.close} onClick={onClose} />
      </div>
      {children && (
        <div id={`${id}-text`} className="ih-box__body">
          <LevelContext value={2}>{children}</LevelContext>
        </div>
      )}
      <div ref={foot} className="ih-box__foot ih-box__foot--end">
        {actions}
      </div>
    </>
  )
  const props = {
    role: 'alertdialog',
    'aria-labelledby': id,
    'aria-describedby': children ? `${id}-text` : undefined,
    className: 'ih-box ih-dialog',
  }
  if (inline) return <div {...props}>{inner}</div>
  return (
    <dialog
      ref={ref}
      {...props}
      // Escape asks, and `open` decides. A second Escape closes it whatever the app says: it is told.
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      onClose={() => {
        if (open && !ref.current?.open) onClose()
      }}
    >
      {inner}
    </dialog>
  )
}
