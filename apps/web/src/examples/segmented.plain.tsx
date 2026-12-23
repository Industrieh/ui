import { Box, Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

export default function SegmentedPlainExample() {
  const [period, setPeriod] = useState('week')
  return (
    <Box
      title="Visits"
      aside={
        <Segmented
          label="Period"
          variant="plain"
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
        />
      }
    >
      Visits of the {period}.
    </Box>
  )
}
