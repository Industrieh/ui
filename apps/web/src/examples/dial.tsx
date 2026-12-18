import { Dial } from '@industrieh/ui-react'

export default function DialExample() {
  return (
    <div className="max-w-[260px]">
      <Dial label="Range" unit="km" defaultValue={40} />
    </div>
  )
}
