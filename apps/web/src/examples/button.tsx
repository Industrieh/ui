import { Button } from '@industrieh/ui-react'

export default function ButtonExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" icon="plus">
        Create a ticket
      </Button>
      <Button icon="refresh">Sync</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete</Button>
      <Button busy icon="refresh">
        Sending
      </Button>
      <Button disabled>Unavailable</Button>
    </div>
  )
}
