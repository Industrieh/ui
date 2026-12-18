import { Select } from '@industrieh/ui-react'

export default function SelectExample() {
  return (
    <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">
      <Select
        label="Status"
        defaultValue="blocked"
        options={[
          { value: 'todo', label: 'To do', icon: 'circle', tone: 'muted' },
          { value: 'blocked', label: 'Blocked', icon: 'warning', tone: 'warn' },
          { value: 'done', label: 'Done', icon: 'check-circle', tone: 'ok' },
        ]}
      />
      <Select label="Team" placeholder="Choose a team" options={['Web', 'Mobile']} />
    </div>
  )
}
