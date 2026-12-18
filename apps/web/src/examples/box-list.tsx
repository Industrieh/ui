import { Box, Button, HealthBars, List, ListRow, Tag } from '@industrieh/ui-react'

export default function BoxListExample() {
  return (
    <Box title="Systems" count={3} flush aside={<Button size="small">Restart all</Button>}>
      <List>
        <ListRow tone="ok" title="Website" href="#" detail="Answers in 120 ms" aside="2 min ago" />
        <ListRow tone="warn" title="Email" detail="2 messages to resend" aside="5 min ago" />
        <ListRow
          tone="ok"
          title="Database"
          tags={<Tag>Paris</Tag>}
          detail="Backed up last night"
          aside={<HealthBars label="7 days" days={['ok', 'ok', 'ok', 'warn', 'ok', 'ok', 'ok']} />}
        />
      </List>
    </Box>
  )
}
