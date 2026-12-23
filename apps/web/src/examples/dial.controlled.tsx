import { Dial } from '@industrieh/ui-react'
import { useState } from 'react'

export default function DialControlledExample() {
  const [hours, setHours] = useState(24)
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="w-[220px]">
        <Dial
          label="Keep the backups"
          unit="h"
          min={12}
          max={72}
          step={12}
          buttons={false}
          value={hours}
          onChange={setHours}
        />
      </div>
      <p className="text-muted">Backups are kept for {hours} hours.</p>
    </div>
  )
}
