import * as React from 'react'

import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  actions: React.ReactNode
  children?: React.ReactNode
  /** Rendered in the page, for previews. */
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
    id = React.useId()
  React.useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  const inner = (
    <>
      <div className="ih-box__head">
        <h2 id={id}>{title}</h2>
        <Button variant="ghost" icon="close" label={labels.close} onClick={onClose} />
      </div>
      <div className="ih-box__body">{children}</div>
      <div className="ih-box__foot ih-box__foot--end">{actions}</div>
    </>
  )
  if (inline)
    return (
      <div role="dialog" aria-labelledby={id} className="ih-box ih-dialog">
        {inner}
      </div>
    )
  return (
    <dialog ref={ref} aria-labelledby={id} className="ih-box ih-dialog" onClose={onClose}>
      {inner}
    </dialog>
  )
}
