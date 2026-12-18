import { Button, Tooltip } from '@industrieh/ui-react'

export default function TooltipExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tooltip text="Fetch everything" shortcut="R">
        <Button icon="refresh" label="Fetch everything" />
      </Tooltip>
      <Tooltip text="Undo" shortcut="z">
        <Button icon="undo" label="Undo" />
      </Tooltip>
    </div>
  )
}
