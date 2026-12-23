import { Button } from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop'
import { useState } from 'react'

const START = [
  { id: 'shop', label: 'shop', title: '~/projects/shop' },
  { id: 'blog', label: 'blog', state: 'error' as const },
]

export default function WindowBarStatesExample() {
  const [tabs, setTabs] = useState(START)
  const [current, setCurrent] = useState<string | null>(null)
  return (
    <WindowBar
      addLabel="Open a project"
      tabs={tabs}
      value={current}
      onSelect={setCurrent}
      onAdd={() => setCurrent(null)}
      onClose={(id) => {
        setTabs(tabs.filter((t) => t.id !== id))
        if (id === current) setCurrent(null)
      }}
    >
      <Button size="small" variant="ghost" icon="settings" label="Settings" />
    </WindowBar>
  )
}
