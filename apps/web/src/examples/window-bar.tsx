import { WindowBar } from '@industrieh/ui-react/desktop'

export default function WindowBarExample() {
  return (
    <WindowBar
      lights
      addLabel="Open a project"
      value="shop"
      onClose={() => {}}
      tabs={[
        { id: 'shop', label: 'shop' },
        { id: 'blog', label: 'blog', state: 'busy' },
      ]}
    />
  )
}
