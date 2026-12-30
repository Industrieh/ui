import { LineChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

const HOURS = Array.from({ length: 13 }, (_, i) => `${i + 7}:00`)

export default function LineChartCompareExample() {
  return (
    <Box title="Time to answer">
      <LineChart
        label="Time to answer, by hour"
        labels={HOURS}
        unit="ms"
        series={[
          {
            name: 'Today',
            values: [118, 124, 161, 188, 176, null, null, 169, 214, 238, 201, 158, 131],
          },
          {
            name: 'Yesterday',
            values: [112, 119, 140, 152, 149, 143, 146, 155, 163, 158, 147, 129, 120],
            muted: true,
          },
        ]}
        target={{ label: 'Limit', value: 220 }}
      />
    </Box>
  )
}
