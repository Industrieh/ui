import { Accordion, Box, Button } from '@industrieh/ui-react'

export default function AccordionExample() {
  return (
    <Box flush>
      <Accordion
        defaultValue="a"
        items={[
          { id: 'a', title: 'feat/search', aside: '3 commits', content: <Button>Rebase</Button> },
          { id: 'b', title: 'fix/footer', aside: '1 commit', content: <Button>Rebase</Button> },
        ]}
      />
    </Box>
  )
}
