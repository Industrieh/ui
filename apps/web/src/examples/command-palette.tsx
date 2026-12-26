import { CommandPalette } from '@industrieh/ui-react'
import { useState } from 'react'

export default function CommandPaletteExample() {
  const [last, setLast] = useState('nothing')
  return (
    <div className="flex flex-wrap items-center gap-3">
      <CommandPalette
        label="Search atlas"
        className="md:w-64"
        items={[
          {
            label: 'New ticket',
            icon: 'plus',
            shortcut: 'n',
            onSelect: () => setLast('New ticket'),
          },
          {
            label: 'Fetch everything',
            icon: 'refresh',
            onSelect: () => setLast('Fetch everything'),
          },
          {
            label: 'shop',
            detail: '12 open tickets',
            icon: 'folder',
            group: 'Projects',
            onSelect: () => setLast('shop'),
          },
          {
            label: 'blog',
            detail: 'Nothing to report',
            icon: 'folder',
            group: 'Projects',
            onSelect: () => setLast('blog'),
          },
          {
            label: 'Accounts',
            icon: 'settings',
            group: 'Settings',
            keywords: ['password', 'email'],
            onSelect: () => setLast('Accounts'),
          },
        ]}
      />
      <span className="text-muted">Last choice: {last}</span>
    </div>
  )
}
