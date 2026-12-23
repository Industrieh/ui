import { Segmented } from '@industrieh/ui-react'
import { useState } from 'react'

import { version } from '../../../../packages/ui-react/package.json'
import { Code } from './code'

// `0.1.0-beta.1` is published under `beta`: without the tag, npm gives an older version.
const channel = version.split('-')[1]?.split('.')[0]
const PACKAGES = ['@industrieh/ui-react', '@industrieh/ui-styles']
  .map((name) => (channel ? `${name}@${channel}` : name))
  .join(' ')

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
      language="shell"
      label="the install command"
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
