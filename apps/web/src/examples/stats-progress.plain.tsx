import { Box, Stats } from '@industrieh/ui-react'

export default function StatsPlainExample() {
  return (
    <Box title="atlas-1" aside="Paris">
      <Stats
        label="atlas-1"
        variant="plain"
        items={[
          { label: 'Cores', value: 8 },
          { label: 'Memory', value: '16 GB' },
          { label: 'Disk', value: '91%', tone: 'warn' },
          { label: 'Sites', value: 12 },
        ]}
      />
    </Box>
  )
}
