import { Progress } from '@industrieh/ui-react'

/** A bar, next to its number. The sentence says it all: the bar has no name of its own. */
export function ReleasePoints() {
  return (
    <div className="flex flex-col gap-2">
      <p>5 points done, 3 blocked, out of 25</p>
      <Progress
        label=""
        total={25}
        parts={[
          { value: 5, tone: 'ok' },
          { value: 3, tone: 'warn' },
        ]}
        className="w-full"
      />
    </div>
  )
}
