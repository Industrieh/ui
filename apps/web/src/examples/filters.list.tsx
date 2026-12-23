import { Box, Filters, List, ListRow } from '@industrieh/ui-react'
import { useState } from 'react'

const BRANCHES = [
  { name: 'feat/checkout', tone: 'ok' as const },
  { name: 'feat/search', tone: 'ok' as const },
  { name: 'fix/footer', tone: 'warn' as const },
]

export default function FiltersListExample() {
  const [state, setState] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-4">
      <Filters
        label="States"
        value={state}
        onChange={setState}
        options={[
          { value: 'ok', label: '2 ready', tone: 'ok' },
          { value: 'warn', label: '1 behind', tone: 'warn' },
        ]}
      />
      <Box flush>
        <List>
          {BRANCHES.filter((b) => state === null || b.tone === state).map((b) => (
            <ListRow key={b.name} tone={b.tone} title={b.name} />
          ))}
        </List>
      </Box>
    </div>
  )
}
