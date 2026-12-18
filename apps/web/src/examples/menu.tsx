import { Menu } from '@industrieh/ui-react'
import { useState } from 'react'

export default function MenuExample() {
  const [last, setLast] = useState('nothing')
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Menu
        label="Ticket actions"
        align="start"
        items={[
          { label: 'Open', icon: 'arrow-right', shortcut: 'o', onSelect: () => setLast('Open') },
          { label: 'Attach to a branch', icon: 'branch', onSelect: () => setLast('Attach') },
          { label: 'Merge', icon: 'merge', disabled: true },
          'separator',
          { label: 'Delete', icon: 'trash', danger: true, onSelect: () => setLast('Delete') },
        ]}
      />
      <Menu
        label="Sort"
        align="start"
        icon="chevron-down"
        items={[{ label: 'By date' }, { label: 'By name' }]}
      >
        Sort
      </Menu>
      <span className="text-muted">Last choice: {last}</span>
    </div>
  )
}
