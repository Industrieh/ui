import { List, ListRow, Tabs } from '@industrieh/ui-react'

export default function TabsBoxedExample() {
  return (
    <Tabs
      boxed
      label="Release 2.4"
      items={[
        {
          id: 'branches',
          label: 'Branches',
          icon: 'branch',
          count: 2,
          content: (
            <List>
              <ListRow tone="ok" title="feat/checkout" aside="Ready" />
              <ListRow tone="warn" title="fix/footer" aside="Behind" />
            </List>
          ),
        },
        {
          id: 'tickets',
          label: 'Tickets',
          icon: 'ticket',
          count: 1,
          content: (
            <List>
              <ListRow title="shop#41" detail="Pay with a saved card" />
            </List>
          ),
        },
      ]}
    />
  )
}
