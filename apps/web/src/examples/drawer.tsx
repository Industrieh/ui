import { Drawer, Select, Setting, Stepper } from '@industrieh/ui-react'

export default function DrawerExample() {
  return (
    <div className="max-w-[400px]">
      {/* `inline` keeps it in the page, for this example. In an app it opens over the page. */}
      <Drawer open inline onClose={() => {}} title="shop#38">
        <Setting title="Status">
          <Select
            label="Status"
            hideLabel
            defaultValue="blocked"
            options={[
              { value: 'progress', label: 'In progress', icon: 'clock' },
              { value: 'blocked', label: 'Blocked', icon: 'warning', tone: 'warn' },
              { value: 'done', label: 'Done', icon: 'check-circle', tone: 'ok' },
            ]}
          />
        </Setting>
        <Setting title="Points">
          <Stepper label="Points" defaultValue={3} min={1} max={13} />
        </Setting>
      </Drawer>
    </div>
  )
}
