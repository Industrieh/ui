import { Button, Dialog } from '@industrieh/ui-react'
import { useState } from 'react'

export default function DialogExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" icon="trash" onClick={() => setOpen(true)}>
        Delete the project
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete shop?"
        actions={
          <>
            <Button onClick={() => setOpen(false)}>Keep</Button>
            <Button variant="danger-solid" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </>
        }
      >
        The branch tags will be lost. The git repository does not change.
      </Dialog>
    </>
  )
}
