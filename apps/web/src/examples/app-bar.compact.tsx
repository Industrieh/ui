import { AppBar, Button } from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop'

export default function AppBarCompactExample() {
  return (
    <div>
      <WindowBar
        addLabel="Open a project"
        value="shop"
        tabs={[
          { id: 'shop', label: 'shop' },
          { id: 'blog', label: 'blog' },
        ]}
      />
      <AppBar
        compact
        nav={[
          { label: 'Tree', icon: 'tree', href: '#/components/tree', current: true },
          { label: 'Tickets', icon: 'ticket', href: '#/components/board' },
        ]}
      >
        <Button size="small" variant="ghost" icon="undo" label="Undo" />
      </AppBar>
    </div>
  )
}
