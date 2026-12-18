import { Box, Figure, Horizon } from '@industrieh/ui-react'

export default function HorizonFigureExample() {
  return (
    <Box screen title="Visits">
      <Figure value={12480} label="visits this week" trend="Up 8% on last week" />
      <Horizon
        unit="visits"
        data={[
          { label: 'Mon', value: 1640 },
          { label: 'Tue', value: 1720 },
          { label: 'Wed', value: 1980 },
          { label: 'Thu', value: 1510 },
          { label: 'Fri', value: 2240 },
          { label: 'Sat', value: 1890 },
          { label: 'Sun', value: 1500 },
        ]}
      />
    </Box>
  )
}
