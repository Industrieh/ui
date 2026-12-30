import { LineChart } from '@industrieh/ui-charts'
import { Box, Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

const DAY = 86_400_000
const DATES = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2026, 0, 1) + i * DAY).toISOString().slice(0, 10),
)
const visits = (start: number, growth: number) =>
  DATES.map((_, i) =>
    Math.round(start + growth * i + 120 * Math.sin(i / 27) + 90 * Math.sin((i * 2 * Math.PI) / 7)),
  )
const SERIES = [
  { name: 'shop', values: visits(520, 1.6) },
  { name: 'blog', values: visits(300, 0.6) },
]

export default function LineChartExample() {
  const [days, setDays] = useState('90')
  return (
    <Box
      title="Visits"
      aside={
        <Segmented
          label="Period"
          variant="plain"
          value={days}
          onChange={setDays}
          options={[
            { value: '30', label: '30 d' },
            { value: '90', label: '90 d' },
            { value: '365', label: '1 y' },
          ]}
        />
      }
    >
      <LineChart
        area
        label="Visits each day"
        dates={DATES}
        series={SERIES}
        from={DATES.length - Number(days)}
      />
    </Box>
  )
}
