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
      <div className="flex flex-col gap-2">
        <p>5 points done, 3 blocked, 9 started, out of 25</p>
        <Progress
          label=""
          total={25}
          parts={[
            { value: 5, tone: 'ok' },
            { value: 3, tone: 'warn' },
            { value: 9, tone: 'muted' },
          ]}
        />
      </div>
    </div>
  )
}
