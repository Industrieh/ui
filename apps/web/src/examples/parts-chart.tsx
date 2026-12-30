import { PartsChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

export default function PartsChartExample() {
  return (
    <Box title="Where the orders stop">
      <PartsChart
        label="Where the orders stop"
        parts={[
          { label: 'Paid', value: 1284 },
          { label: 'Left at the payment', value: 612 },
          { label: 'Left at the address', value: 438 },
          { label: 'Left in the cart', value: 1935 },
        ]}
      />
    </Box>
  )
}
