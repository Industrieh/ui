import { Box, Status, Tree } from '@industrieh/ui-react'
import { useState } from 'react'

export default function TreeExample() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <Box screen title="Branches" flush>
      <Tree
        label="Branches"
        columns={['Main', 'Release', 'Feature', 'Bug']}
        selected={selected}
        onSelect={setSelected}
        nodes={[
          { id: 'm', parent: null, column: 0, icon: 'shape-target', title: 'main' },
          {
            id: 'r',
            parent: 'm',
            column: 1,
            icon: 'shape-triangle',
            prefix: 'release/',
            title: '2.4',
          },
          {
            id: 'c',
            parent: 'r',
            column: 2,
            icon: 'shape-star',
            prefix: 'feat/',
            title: 'checkout',
            detail: <Status tone="ok">Ready</Status>,
          },
          {
            id: 'b',
            parent: 'r',
            column: 3,
            icon: 'shape-diamond',
            prefix: 'fix/',
            title: 'cart-total',
            detail: <Status tone="warn">Behind</Status>,
          },
        ]}
      />
    </Box>
  )
}
