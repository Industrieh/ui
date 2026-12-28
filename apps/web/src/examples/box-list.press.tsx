import { Box, Drawer, List, ListRow, Stepper } from '@industrieh/ui-react'
import { useState } from 'react'

const MACHINES = [
  { name: 'atlas-1', detail: 'Paris, 8 cores' },
  { name: 'atlas-2', detail: 'Dublin, 16 cores' },
  { name: 'shop-db', detail: 'Paris, 32 cores' },
]

export default function RowPressExample() {
  const [open, setOpen] = useState<string | null>(null)
  const machine = MACHINES.find(({ name }) => name === open)
  return (
    <>
      <Box title="Machines" flush>
        <List>
          {MACHINES.map(({ name, detail }) => (
            <ListRow
              key={name}
              title={name}
              detail={detail}
              selected={name === open}
              onSelect={() => setOpen(name)}
              aside={<Stepper label={`Copies of ${name}`} defaultValue={1} min={1} max={9} />}
            />
          ))}
        </List>
      </Box>
      <Drawer open={!!machine} onClose={() => setOpen(null)} title={machine?.name}>
        <p className="p-4">{machine?.detail}</p>
      </Drawer>
    </>
  )
}
