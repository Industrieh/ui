import { Progress, Stats } from '@industrieh/ui-react'

export default function StatsProgressExample() {
  return (
    <div className="flex flex-col gap-4">
      <Stats
        label="Tickets"
        items={[
          { label: 'To do', value: 5 },
          { label: 'Blocked', value: 1, tone: 'warn' },
          { label: 'Done', value: 2, tone: 'ok' },
        ]}
      />
      <Progress
        label="8 points out of 25"
        total={25}
        parts={[
          { value: 5, tone: 'ok' },
          { value: 3, tone: 'warn' },
          { value: 9, tone: 'muted' },
        ]}
      />
    </div>
  )
}
