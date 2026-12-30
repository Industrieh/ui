import { BarChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

const SHARES = [4.1, 12.6, 19.8, 21.4, 16.9, 11.2, 7.3, 3.9, 1.8, 1]
const LABELS = SHARES.map((_, i) => String(i + 1))

export default function BarChartExample() {
  return (
    <Box title="Items in an order">
      <BarChart
        label="Items in an order"
        labels={LABELS}
        series={[{ name: 'Orders', values: SHARES }]}
        unit="%"
        caption={(place) => `orders with ${place + 1} ${place === 0 ? 'item' : 'items'}`}
      />
    </Box>
  )
}
