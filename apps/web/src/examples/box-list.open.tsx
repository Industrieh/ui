import { Box, List, ListRow, Stats } from '@industrieh/ui-react'

const MACHINES = [
  { name: 'atlas-1', place: 'Paris', cores: 8, memory: '16 GB', disk: '91%' },
  { name: 'atlas-2', place: 'Dublin', cores: 16, memory: '64 GB', disk: '40%' },
  { name: 'shop-db', place: 'Paris', cores: 32, memory: '128 GB', disk: '62%' },
]

export default function RowOpenExample() {
  return (
    <Box title="Machines" flush>
      <List>
        {MACHINES.map(({ name, place, cores, memory, disk }) => (
          <ListRow key={name} title={name} detail={place} aside={`${cores} cores`}>
            <Stats
              label={name}
              variant="plain"
              items={[
                { label: 'Memory', value: memory },
                { label: 'Disk', value: disk },
              ]}
            />
          </ListRow>
        ))}
      </List>
    </Box>
  )
}
