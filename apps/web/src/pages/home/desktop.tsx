import { Button } from '@industrieh/ui-react'
import { Launch } from '@industrieh/ui-react/desktop'
import { CodeBlock } from '@industrieh/ui-react/docs'
import { useState } from 'react'

import { Heading } from './heading'

const RECENT = ['shop', 'blog', 'docs']

const IMPORT = `import {
  Launch,
  WindowBar,
} from '@industrieh/ui-react/desktop'`

/** The launch screen of a desktop app, and how to get it. */
export function Desktop() {
  const [selected, setSelected] = useState(0)
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      {/* Taller than in an app, so that the whole orbit shows. */}
      <div className="flex flex-col [&>.ih-launch]:min-h-[440px]">
        <Launch
          title="atlas"
          text="Keep your branches tidy."
          points={RECENT}
          selected={selected}
          onSelect={setSelected}
        >
          <Button variant="primary" icon="folder">
            Open a project
          </Button>
          {/* The moon goes to the project under the pointer, or the one that has the focus. */}
          {RECENT.map((name, i) => (
            <Button
              key={name}
              variant="ghost"
              onFocus={() => setSelected(i)}
              onPointerEnter={() => setSelected(i)}
            >
              {name}
            </Button>
          ))}
        </Launch>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <Heading title="Desktop apps, too">
          A window bar with one tab per project, a launch screen with the recent ones on its orbit.
          Made for Tauri, without depending on it.
        </Heading>
        <CodeBlock title="app.tsx" code={IMPORT} />
      </div>
    </section>
  )
}
