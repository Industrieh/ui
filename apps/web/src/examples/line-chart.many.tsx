import { LineChart } from '@industrieh/ui-charts'
import { Box, Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

const COUNT = 50_000
const VALUES = Array.from({ length: COUNT }, (_, i) => {
  const waves = 14 * Math.sin(i / 4000) + 6 * Math.sin(i / 190) + 4 * Math.sin(i * 12.9898)
  return Math.round(44 + waves + (i % 1733 === 0 ? 30 : 0))
})
const PARTS = [
  { value: 'all', label: 'All', from: 0, to: COUNT - 1 },
  { value: 'tenth', label: '10%', from: 21_000, to: 26_000 },
  { value: 'hundredth', label: '1%', from: 23_900, to: 24_400 },
]

export default function LineChartManyExample() {
  const [zoom, setZoom] = useState('all')
  const part = PARTS.find(({ value }) => value === zoom)
  return (
    <Box
      title="50,000 measures"
      aside={
        <Segmented
          label="Zoom"
          variant="plain"
          value={zoom}
          onChange={setZoom}
          options={PARTS.map(({ value, label }) => ({ value, label }))}
        />
      }
    >
      <LineChart
        size="small"
        label="Load of the server"
        series={[{ name: 'Load', values: VALUES }]}
        from={part?.from ?? 0}
        to={part?.to ?? COUNT - 1}
        max={100}
        caption={(place) => `measure ${(place + 1).toLocaleString('en-GB')}`}
      />
    </Box>
  )
}
