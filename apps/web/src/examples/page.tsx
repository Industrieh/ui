import { Box, Button, List, ListRow, Page } from '@industrieh/ui-react'

export default function PageExample() {
  return (
    <Page
      title="Tickets"
      note="Sprint 1"
      action={
        <Button variant="primary" icon="plus">
          Create a ticket
        </Button>
      }
    >
      <Box title="To do" count={2} flush>
        <List>
          <ListRow title="shop#44" detail="Show the delivery date" />
          <ListRow title="shop#45" detail="Sort the catalog by price" />
        </List>
      </Box>
    </Page>
  )
}
