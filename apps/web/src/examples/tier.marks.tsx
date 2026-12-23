import { Tier } from '@industrieh/ui-react'

export default function TierMarksExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Tier value={1} max={3} label="Level 1 out of 3" />
      <Tier value={2} max={3} label="Level 2 out of 3" />
      <Tier value={3} max={3} label="Level 3 out of 3" />
      <Tier value={4} max={6} label="Level 4 out of 6">
        4
      </Tier>
    </div>
  )
}
