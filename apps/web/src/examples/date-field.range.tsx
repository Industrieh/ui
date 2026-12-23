import { DateField } from '@industrieh/ui-react'
import { useState } from 'react'

export default function DateFieldRangeExample() {
  const [start, setStart] = useState<string | null>('2026-12-14')
  const [end, setEnd] = useState<string | null>('2026-12-27')
  // "2026-12-31" sorts like a text: no date to build.
  const wrong = start !== null && end !== null && end < start
  return (
    <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">
      <DateField label="Start" value={start} onChange={setStart} />
      <DateField
        label="End"
        value={end}
        onChange={setEnd}
        min={start ?? undefined}
        error={wrong ? 'Choose a day after the start.' : undefined}
      />
    </div>
  )
}
