import { Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

import { Code } from './code'

const PACKAGES = '@industrieh/ui-react @industrieh/ui-styles'

const COMMANDS: Record<string, string> = {
  bun: `bun add ${PACKAGES}`,
  npm: `npm install ${PACKAGES}`,
  pnpm: `pnpm add ${PACKAGES}`,
}

/** The install command, for the package manager of the visitor. */
export function Install() {
  const [tool, setTool] = useState('bun')
  return (
    <Code
      title={
        <Segmented
          label="Package manager"
          variant="filter"
          value={tool}
          onChange={setTool}
          options={Object.keys(COMMANDS).map((value) => ({ value, label: value }))}
        />
      }
      code={COMMANDS[tool]!}
    />
  )
}
