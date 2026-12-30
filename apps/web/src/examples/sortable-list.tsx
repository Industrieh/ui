import { Box, SortableList } from '@industrieh/ui-react'
import { useState } from 'react'

const STEPS = [
  { id: 'lint', title: 'Lint', detail: 'Two minutes' },
  { id: 'types', title: 'Types', detail: 'One minute' },
  { id: 'tests', title: 'Tests', detail: 'Six minutes, on every branch' },
  { id: 'build', title: 'Build', detail: 'Three minutes' },
]

export default function SortableListExample() {
  const [steps, setSteps] = useState(STEPS)
  return (
    <Box title="Before a deploy" flush>
      <SortableList
        label="Order of the steps"
        items={steps}
        onReorder={(ids) =>
          setSteps(steps.toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)))
        }
      />
    </Box>
  )
}
