import { Status } from '@industrieh/ui-react'

export default function StatusNeutralExample() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <Status tone="info" icon="refresh">
        Syncing
      </Status>
      <Status tone="muted" icon="arrow-right">
        On the way
      </Status>
      <Status tone="muted" icon="clock">
        Waiting
      </Status>
      <Status tone="muted" icon="pause">
        Paused
      </Status>
      <Status tone="muted" icon="hidden">
        Hidden
      </Status>
      <Status tone="muted" icon="exit">
        Left
      </Status>
    </div>
  )
}
