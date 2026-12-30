import { PartsChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

export default function PartsChartRingExample() {
  return (
    <Box title="Tests of the night">
      <PartsChart
        variant="ring"
        label="Tests of the night"
        total="tests"
        parts={[
          { label: 'Passed', value: 412, tone: 'ok' },
          { label: 'To check', value: 38, tone: 'warn' },
          { label: 'Failed', value: 14, tone: 'danger' },
        ]}
      />
    </Box>
  )
}
