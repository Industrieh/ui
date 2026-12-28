import { Button, ScreenBar, Stats } from '@industrieh/ui-react'

export default function ScreenBarExample() {
  return (
    <ScreenBar
      title="Move the shop to another machine"
      onBack={() => {}}
      aside={
        <>
          <Button variant="ghost" icon="undo" label="Undo" />
          <Button variant="ghost" icon="settings" label="Settings" />
        </>
      }
    >
      <Stats
        label="The move"
        variant="plain"
        items={[
          { label: 'Files', value: 1240 },
          { label: 'Left', value: '3 min' },
        ]}
      />
    </ScreenBar>
  )
}
