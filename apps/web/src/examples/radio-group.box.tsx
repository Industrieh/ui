import { Box, Button, RadioGroup } from '@industrieh/ui-react'
import { useState } from 'react'

export default function RadioGroupBoxExample() {
  const [region, setRegion] = useState<string | null>(null)
  return (
    <Box
      title="Region"
      flush
      footer={
        <Button variant="primary" aria-disabled={region === null}>
          {region ? `Move to ${region}` : 'Choose a region'}
        </Button>
      }
    >
      <RadioGroup
        label="Region"
        hideLabel
        value={region}
        onChange={setRegion}
        options={[
          { value: 'Paris', label: 'Paris', aside: '12 ms' },
          { value: 'Dublin', label: 'Dublin', aside: '24 ms' },
          { value: 'Oslo', label: 'Oslo', aside: '31 ms' },
        ]}
      />
    </Box>
  )
}
