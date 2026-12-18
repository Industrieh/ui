import { Tabs } from '@industrieh/ui-react'

export default function TabsExample() {
  return (
    <Tabs
      label="Branch"
      items={[
        { id: 'commits', label: 'Commits', count: 4, content: <p>4 commits to merge.</p> },
        { id: 'tickets', label: 'Tickets', count: 1, content: <p>shop#41 is linked.</p> },
      ]}
    />
  )
}
