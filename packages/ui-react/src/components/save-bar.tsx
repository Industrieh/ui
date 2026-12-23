import * as React from 'react'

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
  return (
    <div className="ih-savebar" role="status">
      <span>{children}</span>
      <Button variant="ghost" onClick={onDiscard}>
        {discardLabel ?? labels.cancel}
      </Button>
      <Button variant="primary" busy={busy} onClick={onSave}>
        {saveLabel ?? labels.save}
      </Button>
    </div>
  )
}
