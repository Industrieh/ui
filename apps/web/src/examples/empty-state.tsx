import { Box, Button, EmptyState } from '@industrieh/ui-react'

export default function EmptyStateExample() {
  return (
    <Box>
      <EmptyState title="No tickets yet" action={<Button>Create a ticket</Button>}>
        GitHub tickets will show up here.
      </EmptyState>
    </Box>
  )
}
