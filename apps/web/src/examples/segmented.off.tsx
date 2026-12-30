import { Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

export default function SegmentedOffExample() {
  const [place, setPlace] = useState('local')
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented
        label="Where it runs"
        value={place}
        onChange={setPlace}
        options={[
          { value: 'local', label: 'On this computer' },
          { value: 'cloud', label: 'Online' },
        ]}
      />
      <Segmented
        label="Size of the machine"
        defaultValue="large"
        disabled={place === 'local' ? 'Only for a site that runs online' : undefined}
        options={[
          { value: 'small', label: 'Small' },
          { value: 'large', label: 'Large' },
        ]}
      />
    </div>
  )
}
