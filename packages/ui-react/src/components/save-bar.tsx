import * as React from 'react'

import { useAnnounceContent } from '../lib/announce'
import { useReturnFocus } from '../lib/focus'
import { useRoom } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface SaveBarProps {
  /** "2 unsaved changes". */
  children: React.ReactNode
  /** Puts every setting back. */
  onDiscard: () => void
  /** Saves every setting at once. */
  onSave: () => void
  /** Saving: the button no longer responds. */
  busy?: boolean
  /** "Cancel" by default. */
  discardLabel?: string
  /** "Save changes" by default. */
  saveLabel?: string
}

/** Appears on the first change and stays at the bottom until it is saved. */
export function SaveBar({
  children,
  onDiscard,
  onSave,
  busy,
  discardLabel,
  saveLabel,
}: SaveBarProps): React.JSX.Element {
  const labels = useLabels()
  const id = React.useId()
  const bar = React.useRef<HTMLDivElement>(null)
  const message = React.useRef<HTMLSpanElement>(null)
  useRoom(bar, 'bottom')
  // It appears far from the setting that was changed.
  useAnnounceContent([message])
  // It leaves with the button that was pressed.
  const returnFocus = useReturnFocus()
  return (
    <div ref={bar} className="ih-savebar" role="region" aria-labelledby={id} {...returnFocus}>
      <span id={id} ref={message}>
        {children}
      </span>
      {/* Together, so that a phone never puts one of them on its own line. */}
      <div className="ih-savebar__actions">
        <Button variant="ghost" onClick={() => onDiscard()}>
          {discardLabel ?? labels.cancel}
        </Button>
        <Button variant="primary" busy={busy} onClick={() => onSave()}>
          {saveLabel ?? labels.save}
        </Button>
      </div>
    </div>
  )
}
