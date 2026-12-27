import * as React from 'react'

import { AboveContext } from '../lib/above'
import { hasContent } from '../lib/has-content'
import { useLabels } from '../lib/labels'
import { LevelContext } from '../lib/level'
import { useModal } from '../lib/use-modal'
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

  const modal = useModal(dialog, {
    open: open && !inline,
    onClose,
    // The one that keeps everything: Enter pressed too fast deletes nothing.
    first: () => buttons.current?.querySelector('button, a[href]'),
  })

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
  return <dialog ref={dialog} {...shared} {...modal} />
}
