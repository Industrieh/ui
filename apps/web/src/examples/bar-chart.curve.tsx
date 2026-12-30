import { BarChart } from '@industrieh/ui-charts'
import { Box, Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

const EXACTLY = [0.6, 4, 12.1, 21.5, 25.1, 20.1, 11.1, 4.2, 1.1, 0.2]
const AT_LEAST = EXACTLY.map((_, i) => EXACTLY.slice(i).reduce((sum, share) => sum + share, 0))
const LABELS = EXACTLY.map((_, i) => String(i))

export default function BarChartCurveExample() {
  const [view, setView] = useState('exactly')
  const least = view === 'least'
  return (
    <Box
      title="Servers that answer"
      aside={
        <Segmented
          label="Count"
          variant="plain"
          value={view}
          onChange={setView}
          options={[
            { value: 'exactly', label: 'Exactly' },
            { value: 'least', label: 'At least' },
          ]}
        />
      }
    >
      <BarChart
        label="Chance of each number of servers"
        labels={LABELS}
        series={[{ name: 'Chance', values: least ? AT_LEAST : EXACTLY }]}
        unit="%"
        curve={least}
        highlight={4}
        {...(least && { max: 100 })}
        caption={(place) => `chance that ${least ? 'at least' : 'exactly'} ${place} answer`}
      />
    </Box>
  )
}
