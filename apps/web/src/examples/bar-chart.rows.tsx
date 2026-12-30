import { BarChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

export default function BarChartRowsExample() {
  return (
    <Box title="Time to build">
      <BarChart
        horizontal
        label="Time to build, with and without the cache"
        labels={['atlas, the whole site', 'shop', 'blog and its pictures']}
        unit="s"
        series={[
          { name: 'Without the cache', values: [142, 88, 61] },
          { name: 'With the cache', values: [71, 34, 27] },
        ]}
      />
    </Box>
  )
}
