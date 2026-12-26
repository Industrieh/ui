import { Callout } from '@industrieh/ui-react/docs'

export default function CalloutExample() {
  return (
    <div className="flex flex-col gap-4">
      <Callout title="One branch at a time">
        A second deploy waits for the first one. Nothing is lost, it only takes longer.
      </Callout>
      <Callout tone="warn" title="Set the region first">
        It cannot change later: the project has to be created again.
      </Callout>
      <Callout tone="danger" title="This deletes the backups">
        They go with the project, and nobody can bring them back.
      </Callout>
    </div>
  )
}
