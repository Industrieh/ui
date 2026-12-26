import { Box, List, ListRow } from '@industrieh/ui-react'
import { Preview } from '@industrieh/ui-react/docs'

const CODE = `import { Box, List, ListRow } from '@industrieh/ui-react'

export function Branches() {
  return (
    <Box title="Branches" flush>
      <List>
        <ListRow icon="branch" title="main" aside="2 hours ago" />
        <ListRow icon="branch" title="checkout" aside="Yesterday" />
      </List>
    </Box>
  )
}`

export default function PreviewTabsExample() {
  return (
    <Preview tabs label="A list of branches" title="branches.tsx" code={CODE}>
      <Box title="Branches" flush>
        <List>
          <ListRow icon="branch" title="main" aside="2 hours ago" />
          <ListRow icon="branch" title="checkout" aside="Yesterday" />
        </List>
      </Box>
    </Preview>
  )
}
