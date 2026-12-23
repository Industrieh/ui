import { Select } from '@industrieh/ui-react'
import { useState } from 'react'

const TEAMS = [
  { value: 'web', label: 'Web' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'data', label: 'Data', disabled: true },
]

export default function SelectControlledExample() {
  const [team, setTeam] = useState('web')
  return (
    <div className="flex max-w-[320px] flex-col gap-3">
      <Select label="Team" options={TEAMS} value={team} onChange={setTeam} />
      <p className="text-muted">Value: {team}. The Data team starts in January.</p>
    </div>
  )
}
