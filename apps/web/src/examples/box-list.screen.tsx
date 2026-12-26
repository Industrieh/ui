import { Box, Figure, Horizon, Select } from '@industrieh/ui-react'

export default function BoxScreenExample() {
  return (
    <Box
      screen
      title="Visits"
      aside={
        <Select label="Site" hideLabel options={['shop', 'blog', 'docs']} defaultValue="shop" />
      }
    >
      <Figure value={6240} label="visits this quarter" />
      <Horizon
        unit="visits"
        data={[
          { label: 'Oct', value: 1870 },
          { label: 'Nov', value: 2410 },
          { label: 'Dec', value: 1960 },
        ]}
      />
    </Box>
  )
}
