import { AppBar, Avatar, Box, List, ListRow, Page, SaveBar, TabBar } from '@industrieh/ui-react'
import { useState } from 'react'

const TICKETS = Array.from({ length: 14 }, (_, i) => `shop#${38 + i}`)

export default function TabBarAppExample() {
  const [current, setCurrent] = useState('Tickets')
  const [picked, setPicked] = useState<string | null>(null)
  const pages = (['Overview', 'Tickets', 'Settings'] as const).map((label) => ({
    label,
    icon: ({ Overview: 'overview', Tickets: 'ticket', Settings: 'settings' } as const)[label],
    current: label === current,
    onSelect: () => setCurrent(label),
  }))
  return (
    <div className="flex min-h-dvh flex-col">
      {/* The same pages in both: a computer shows them here, a phone at the bottom. */}
      <AppBar name="atlas" sticky nav={pages}>
        <Avatar name="Maya Chen" />
      </AppBar>
      <Page title={current}>
        <Box flush>
          <List>
            {TICKETS.map((name) => (
              <ListRow
                key={name}
                title={name}
                selected={name === picked}
                onSelect={() => setPicked(name)}
              />
            ))}
          </List>
        </Box>
        {picked && (
          <SaveBar onDiscard={() => setPicked(null)} onSave={() => setPicked(null)}>
            {picked} goes first
          </SaveBar>
        )}
      </Page>
      <TabBar items={pages} />
    </div>
  )
}
