import { Box, Button, Tooltip } from '@industrieh/ui-react'

export default function ButtonIconExample() {
  return (
    <Box
      title="Branches"
      count={3}
      aside={
        <div className="flex gap-1">
          <Tooltip text="Fetch everything">
            <Button size="small" variant="ghost" icon="refresh" label="Fetch everything" />
          </Tooltip>
          <Button size="small" icon="plus">
            Add
          </Button>
        </div>
      }
    >
      Two buttons in a header, 32px high.
    </Box>
  )
}
