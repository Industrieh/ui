import * as React from 'react'

import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface SaveBarProps {
  /** « 2 changements non enregistrés ». */
  children: React.ReactNode
  onDiscard: () => void
  onSave: () => void
  busy?: boolean
  discardLabel?: string
  saveLabel?: string
}

/** Apparaît au premier changement et reste en bas tant qu'il n'est pas enregistré. */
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
