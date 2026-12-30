import { BarChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

export default function BarChartStackedExample() {
  return (
    <Box title="Visits by device">
      <BarChart
        stacked
        label="Visits by device"
        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
        series={[
          { name: 'Phone', values: [820, 790, 910, 860, 1120, 1490, 1380] },
          { name: 'Computer', values: [1240, 1310, 1280, 1190, 980, 420, 390] },
          { name: 'Tablet', values: [90, 110, 80, 120, 150, 260, 240] },
        ]}
        target={{ label: 'Goal', value: 2000 }}
      />
    </Box>
  )
}
