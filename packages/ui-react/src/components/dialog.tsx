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
  /**
   * The question, with the name of what is at stake: "Delete shop?" For a form, what it does: "Rename
   * shop".
   */
  title: string
  /**
   * The buttons, the one that repeats the verb last. The first one gets the focus, unless there is a
   * field. The one that sends a form has `type="submit"`.
   */
  actions: React.ReactNode
  /** What will be lost, in one or two sentences. Or one to three fields, with `onSubmit`. */
  children?: React.ReactNode
  /**
   * Makes it a short form: the first field gets the focus, and Enter sends it. Gives what was typed, by
   * the `name` of each field. Set `open` to false here, once it is right.
   */
  onSubmit?: (values: FormData) => void
  /** Rendered in the page instead of above it, for previews. */
  inline?: boolean
}

/** What a reader types in, or sets. React Aria hides one in the page, for the browser to fill it. */
const FIELD =
  ':is(input:not([type="hidden"]), select, textarea, .ih-input--button):not(:disabled, [aria-hidden="true"] *)'

/** A decision that blocks what comes next, or a short form. */
export function Dialog({
  open,
  onClose,
  title,
  actions,
  children,
  onSubmit,
  inline,
}: DialogProps): React.JSX.Element | null {
  const labels = useLabels()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const form = React.useRef<HTMLFormElement>(null)
  const buttons = React.useRef<HTMLDivElement>(null)
  const [above, setAbove] = React.useState<HTMLElement | null>(null)
  const titleId = React.useId()
  const textId = `${titleId}-text`
  const explained = hasContent(children)

  const modal = useModal(dialog, {
    open: open && !inline,
    onClose,
    // Without a field, the one that keeps everything: Enter pressed too fast deletes nothing.
    first: () =>
      form.current?.querySelector(FIELD) ?? buttons.current?.querySelector('button, a[href]'),
    isQuiet: !!onSubmit,
  })
  const send = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Not to a form of the app around it.
    e.stopPropagation()
    onSubmit?.(new FormData(e.currentTarget))
  }

  const content = (
    <>
      {explained && (
        <div id={textId} className="ih-box__body">
          <LevelContext value={2}>{children}</LevelContext>
        </div>
      )}
      <div ref={buttons} className="ih-box__foot ih-box__foot--end">
        {actions}
      </div>
    </>
  )
  const shared = {
    // A decision is read as a whole, as soon as it opens. A form is read field by field.
    role: onSubmit ? 'dialog' : 'alertdialog',
    'aria-labelledby': titleId,
    'aria-describedby': explained && !onSubmit ? textId : undefined,
    className: 'ih-box ih-dialog',
    children: (
      <AboveContext value={above}>
        <div className="ih-box__head">
          <h2 id={titleId}>{title}</h2>
          <Button variant="ghost" icon="close" label={labels.close} onClick={() => onClose()} />
        </div>
        {onSubmit ? (
          <form ref={form} onSubmit={send} className="ih-dialog__form">
            {content}
          </form>
        ) : (
          content
        )}
        {!inline && <div ref={setAbove} className="ih-dialog__above" />}
      </AboveContext>
    ),
  }
  if (inline) return open ? <div {...shared} /> : null
  return <dialog ref={dialog} {...shared} {...modal} />
}
