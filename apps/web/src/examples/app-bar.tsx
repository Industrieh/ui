import { AppBar, Avatar, Button } from '@industrieh/ui-react'

export default function AppBarExample() {
  return (
    <AppBar
      name="atlas"
      homeHref="#/components/app-bar"
      nav={[
        { label: 'Overview', icon: 'overview', href: '#/components/app-bar', current: true },
        { label: 'Tickets', icon: 'ticket', href: '#/components/board', count: 12 },
        { label: 'Settings', icon: 'settings', href: '#/components/side-nav' },
      ]}
    >
      <Button variant="ghost" icon="search" label="Search" />
      <Avatar name="Maya Chen" />
    </AppBar>
  )
}
