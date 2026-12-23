import { Button, Drawer } from '@industrieh/ui-react'
import { useState } from 'react'

export default function DrawerOverExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open shop#38</Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="shop#38"
        footer={<Button icon="external">Open on GitHub</Button>}
      >
        <p className="p-4">Search the catalog. The page behind still works.</p>
      </Drawer>
    </>
  )
}
