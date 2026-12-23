import { Button, Segmented } from '@industrieh/ui-react'
import { Launch } from '@industrieh/ui-react/desktop'
import { useState } from 'react'

export default function LaunchStatesExample() {
  const [state, setState] = useState('busy')
  return (
    <div className="flex flex-col gap-4">
      <Segmented
        label="State"
        value={state}
        onChange={setState}
        options={[
          { value: 'busy', label: 'Starting' },
          { value: 'drop', label: 'Dropping' },
          { value: 'failed', label: 'Failed' },
        ]}
      />
      {state === 'busy' && <Launch busy title="Opening shop" text="Reading 6 branches." />}
      {state === 'drop' && <Launch drop title="Drop the folder" text="It opens as a project." />}
      {state === 'failed' && (
        <Launch tone="danger" title="shop did not open" text="The folder has moved.">
          <Button icon="folder">Find the folder</Button>
        </Launch>
      )}
    </div>
  )
}
