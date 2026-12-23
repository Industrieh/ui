import { Stats } from '@industrieh/ui-react'

export default function StatsLinksExample() {
  return (
    <Stats
      label="The project"
      items={[
        { label: 'Branches', value: 6, icon: 'branch', href: '#/components/tree' },
        { label: 'Tickets', value: 12, icon: 'ticket', href: '#/components/board' },
        { label: 'Failed', value: 1, tone: 'danger', href: '#/components/notice' },
      ]}
    />
  )
}
