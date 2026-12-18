import { Box, Timeline } from '@industrieh/ui-react'

const DONE = [1, 0, 2, 2, null, null, null, null, null, null]

export default function TimelineExample() {
  return (
    <Box screen title="Sprint 1">
      <Timeline
        label="Sprint 1, day 4 of 10, 5 tickets done"
        caption="Today, 2 done"
        today={3}
        days={DONE.map((value, i) => ({ label: String(14 + i), value }))}
      />
    </Box>
  )
}
