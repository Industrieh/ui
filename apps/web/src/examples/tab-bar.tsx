import { Page, TabBar } from '@industrieh/ui-react'
import { useState } from 'react'

const PAGES = [
  { label: 'Overview', icon: 'overview' },
  { label: 'Tickets', icon: 'ticket', count: 12 },
  { label: 'Branches', icon: 'branch' },
  { label: 'Settings', icon: 'settings' },
] as const

export default function TabBarExample() {
  const [current, setCurrent] = useState('Overview')
  return (
    // As tall as the window: under a short page, the TabBar stays at the bottom.
    <div className="flex min-h-dvh flex-col">
      <Page title={current}>Nothing new since yesterday.</Page>
      <TabBar
        items={PAGES.map((page) => ({
          ...page,
          current: page.label === current,
          // In an app, `href` in its place: each page then has its address.
          onSelect: () => setCurrent(page.label),
        }))}
      />
    </div>
  )
}
