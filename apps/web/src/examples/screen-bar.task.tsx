import { ActionBar, Button, Page, RadioGroup, ScreenBar, StepNav } from '@industrieh/ui-react'
import { useState } from 'react'

const STEPS = [
  { label: 'Site', options: ['shop', 'blog', 'docs'] },
  { label: 'Machine', options: ['Small', 'Large', 'Huge'] },
  { label: 'Region', options: ['Paris', 'Dublin', 'Oslo', 'Milan', 'Madrid', 'Berlin'] },
]

export default function TaskExample() {
  const [at, setAt] = useState(0)
  const [chosen, setChosen] = useState<string[]>([])
  const last = at === STEPS.length - 1
  return (
    // As tall as the window: under a short page, the ActionBar stays at the bottom.
    <div className="flex min-h-dvh flex-col">
      <ScreenBar title="Move a site" onClose={() => setAt(0)}>
        <StepNav
          label="Move a site"
          items={STEPS.map(({ label }, i) => ({
            label,
            done: i < chosen.length,
            current: i === at,
            // A step opens once the ones before it are done.
            ...(i <= chosen.length ? { onSelect: () => setAt(i) } : {}),
          }))}
        />
      </ScreenBar>
      <Page title="">
        {STEPS.filter((_, i) => i === at).map(({ label, options }) => (
          <RadioGroup
            key={label}
            label={label}
            options={options.map((name) => ({ value: name, label: name }))}
            value={chosen[at] ?? null}
            onChange={(name) => setChosen([...chosen.slice(0, at), name, ...chosen.slice(at + 1)])}
          />
        ))}
      </Page>
      <ActionBar
        {...(at > 0 ? { onBack: () => setAt(at - 1) } : {})}
        action={
          <Button
            variant="primary"
            aria-disabled={at === chosen.length}
            onClick={() => setAt(last ? 0 : at + 1)}
          >
            {last ? 'Move the site' : 'Next'}
          </Button>
        }
      >
        {chosen.length} of {STEPS.length} chosen
      </ActionBar>
    </div>
  )
}
