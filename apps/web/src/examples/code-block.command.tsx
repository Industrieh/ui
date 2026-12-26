import { Segmented } from '@industrieh/ui-react'
import { CodeBlock } from '@industrieh/ui-react/docs'
import { useState } from 'react'

const COMMANDS = {
  bun: 'bun add atlas atlas-render',
  npm: 'npm install atlas atlas-render',
  pnpm: 'pnpm add atlas atlas-render',
}
type Tool = keyof typeof COMMANDS

export default function CodeBlockCommandExample() {
  const [tool, setTool] = useState<Tool>('bun')
  return (
    <CodeBlock
      language="shell"
      label="the install command"
      title={
        <Segmented
          label="Package manager"
          variant="filter"
          value={tool}
          onChange={(value) => setTool(value as Tool)}
          options={Object.keys(COMMANDS).map((value) => ({ value, label: value }))}
        />
      }
      code={COMMANDS[tool]}
    />
  )
}
