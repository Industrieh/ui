import { Button, Progress } from '@industrieh/ui-react'
import { useState } from 'react'

export default function ProgressBusyExample() {
  const [isRunning, setRunning] = useState(false)
  return (
    <div className="flex flex-col items-start gap-3">
      <Button onClick={() => setRunning(!isRunning)}>{isRunning ? 'Stop' : 'Count again'}</Button>
      {isRunning ? (
        <>
          <p>Counting the visits</p>
          <Progress busy label="Counting the visits" />
        </>
      ) : (
        <>
          <p>8 visits out of 12 come from a phone</p>
          <Progress label="" total={12} parts={[{ value: 8, tone: 'accent' }]} />
        </>
      )}
    </div>
  )
}
