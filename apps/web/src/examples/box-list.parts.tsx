import { Box, Button, Section } from '@industrieh/ui-react'

export default function BoxPartsExample() {
  return (
    <Box
      title="Release 2.4"
      flush
      footer={
        <Button size="small" icon="external">
          Open the release
        </Button>
      }
    >
      <Section title="New">Pay with a saved card.</Section>
      <Section title="Fixed">The total of the cart, with a discount.</Section>
    </Box>
  )
}
