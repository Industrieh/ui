import { ActionBar, Box, Button, Checkbox, List, ListRow, Page } from '@industrieh/ui-react'
import { useState } from 'react'

const BRANCHES = ['fix/cart', 'feat/search', 'fix/login', 'docs/setup', 'feat/export']

export default function ActionBarExample() {
  const [picked, setPicked] = useState(['fix/cart'])
  const toggle = (name: string) =>
    setPicked(picked.includes(name) ? picked.filter((it) => it !== name) : [...picked, name])
  return (
    // As tall as the window: under a short page, the ActionBar stays at the bottom.
    <div className="flex min-h-dvh flex-col">
      <Page title="Branches">
        <Box title="Merged" flush>
          <List>
            {BRANCHES.map((name) => (
              <ListRow
                key={name}
                title={
                  <Checkbox
                    label={name}
                    checked={picked.includes(name)}
                    onChange={() => toggle(name)}
                  />
                }
              />
            ))}
          </List>
        </Box>
      </Page>
      <ActionBar
        onBack={() => {}}
        action={
          <Button variant="primary" aria-disabled={picked.length === 0}>
            Archive
          </Button>
        }
      >
        {picked.length} of {BRANCHES.length} selected
      </ActionBar>
    </div>
  )
}
