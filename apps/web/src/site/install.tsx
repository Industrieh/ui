import { Segmented } from '@industrieh/ui-react'
import { CodeBlock } from '@industrieh/ui-react/docs'
import { useState } from 'react'

import { version } from '../../../../packages/ui-react/package.json'

// `0.1.0-beta.1` is published under `beta`: without the tag, npm gives an older version.
const channel = version.split('-')[1]?.split('.')[0]
const PACKAGES = ['@industrieh/ui-react', '@industrieh/ui-styles']
const tagged = (name: string) => (channel ? `${name}@${channel}` : name)

const TOOLS = { bun: 'bun add', npm: 'npm install', pnpm: 'pnpm add' }
type Tool = keyof typeof TOOLS

/** The install command, for the package manager of the visitor. */
export function Install({ packages = PACKAGES }: { packages?: string[] }) {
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
          options={Object.keys(TOOLS).map((value) => ({ value, label: value }))}
        />
      }
      code={`${TOOLS[tool]} ${packages.map(tagged).join(' ')}`}
    />
  )
}
