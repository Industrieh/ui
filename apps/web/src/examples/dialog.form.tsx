import { Button, Dialog, Field } from '@industrieh/ui-react'
import { useState } from 'react'

export default function DialogFormExample() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('shop')
  const [error, setError] = useState('')
  const close = () => {
    setOpen(false)
    setError('')
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button icon="edit" onClick={() => setOpen(true)}>
        Rename
      </Button>
      <span className="text-muted">{name}</span>
      <Dialog
        open={open}
        onClose={close}
        title={`Rename ${name}`}
        onSubmit={(values) => {
          const typed = String(values.get('name')).trim()
          if (!typed) return setError('Type a name, like shop-2')
          setName(typed)
          close()
        }}
        actions={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" variant="primary">
              Rename
            </Button>
          </>
        }
      >
        <Field name="name" label="Name" defaultValue={name} error={error} autoComplete="off" />
      </Dialog>
    </div>
  )
}
