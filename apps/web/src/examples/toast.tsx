import { Button, Toast } from '@industrieh/ui-react'
import { useState } from 'react'

export default function ToastExample() {
  const [shown, setShown] = useState(false)
  return (
    <div>
      <Button onClick={() => setShown(true)}>Move the ticket</Button>
      {shown && (
        <Toast
          duration={20000}
          onClose={() => setShown(false)}
          action={{ label: 'Undo', onSelect: () => setShown(false) }}
        >
          shop#44 moved to In progress
        </Toast>
      )}
    </div>
  )
}
