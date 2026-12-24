import { Button } from '@industrieh/ui-react'
import { WindowBar, type WindowTab } from '@industrieh/ui-react/desktop'
import { useState } from 'react'

const START: WindowTab[] = [
  { id: 'shop', label: 'shop', title: '~/projects/shop' },
  { id: 'blog', label: 'blog', state: 'error' },
]

export default function WindowBarStatesExample() {
  const [tabs, setTabs] = useState(START)
  const [current, setCurrent] = useState<string | null>(null)

  const mark = (id: string, state?: WindowTab['state']) =>
    setTabs((all) => all.map((t) => (t.id === id ? { ...t, state } : t)))

  const open = (id: string) => {
    setCurrent(id)
    if (tabs.find((t) => t.id === id)?.state !== 'error') return
    mark(id, 'busy')
    // In an app, the project that opens ends it.
    setTimeout(() => mark(id), 2000)
  }

  return (
    <WindowBar
      addLabel="Open a project"
      tabs={tabs}
      value={current}
      onSelect={open}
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
