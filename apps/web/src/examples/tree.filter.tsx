import { Box, Stepper, Tree } from '@industrieh/ui-react'
import { useState } from 'react'

export default function TreeFilterExample() {
  const [zoom, setZoom] = useState(80)
  return (
    <Box
      screen
      flush
      title="Fixes only"
      aside={
        <Stepper
          label="Zoom"
          unit="%"
          min={50}
          max={120}
          step={10}
          value={zoom}
          onChange={setZoom}
        />
      }
    >
      <Tree
        label="Branches"
        columns={['Main', 'Work']}
        zoom={zoom}
        dim={(n) => n.prefix !== 'fix/'}
        nodes={[
          { id: 'm', parent: null, column: 0, icon: 'shape-target', title: 'main' },
          { id: 'a', parent: 'm', column: 1, prefix: 'feat/', title: 'search' },
          { id: 'b', parent: 'm', column: 1, prefix: 'fix/', title: 'footer' },
        ]}
      />
    </Box>
  )
}
