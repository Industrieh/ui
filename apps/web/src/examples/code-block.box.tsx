import { Box, Figure } from '@industrieh/ui-react'
import { CodeBlock } from '@industrieh/ui-react/docs'

export default function CodeBlockBoxExample() {
  return (
    <Box title="A number" flush>
      <div className="border-b border-line p-4">
        <Figure value={6240} label="visits this quarter" />
      </div>
      <CodeBlock bare code={`<Figure value={6240} label="visits this quarter" />`} />
    </Box>
  )
}
