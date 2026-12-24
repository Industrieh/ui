import { Box, Figure, Horizon } from '@industrieh/ui-react'
import { useState } from 'react'

const DAYS = [
  { label: 'Mon', name: 'Monday', value: 1640 },
  { label: 'Tue', name: 'Tuesday', value: 1720 },
  { label: 'Wed', name: 'Wednesday', value: 1980 },
  { label: 'Thu', name: 'Thursday', value: 1510 },
  { label: 'Fri', name: 'Friday', value: 2240 },
]

export default function HorizonLinkedExample() {
  const [selected, setSelected] = useState(2)
  const day = DAYS[selected]
  return (
    <Box screen title="Visits">
      {day && <Figure value={day.value} label={`visits on ${day.name}`} />}
      <Horizon unit="visits" data={DAYS} selected={selected} onSelect={setSelected} />
    </Box>
  )
}
