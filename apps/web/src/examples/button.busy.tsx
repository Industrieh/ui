import { Button } from '@industrieh/ui-react'
import { useEffect, useState } from 'react'

export default function ButtonBusyExample() {
  const [sending, setSending] = useState(false)

  // In an app, the answer of the server ends it.
  useEffect(() => {
    if (!sending) return
    const timer = setTimeout(() => setSending(false), 2000)
    return () => clearTimeout(timer)
  }, [sending])

  return (
    <Button icon="refresh" busy={sending} onClick={() => setSending(true)}>
      {sending ? 'Sending' : 'Send again'}
    </Button>
  )
}
