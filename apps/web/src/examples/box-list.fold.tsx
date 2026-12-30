import { Box, Button, Section, Setting, Stepper, Switch } from '@industrieh/ui-react'
import { useState } from 'react'

export default function BoxFoldExample() {
  const [copies, setCopies] = useState(4)
  const isTooMany = copies > 3
  return (
    <div className="flex flex-col gap-4">
      <Box
        collapsible
        flush
        title="Machines"
        summary={isTooMany ? `${copies} copies, 3 at most on this plan` : `${copies} copies`}
        summaryTone={isTooMany ? 'warn' : 'ok'}
        aside={
          <Button size="small" onClick={() => setCopies(2)}>
            Reset
          </Button>
        }
      >
        <Setting title="Copies of shop">
          <Stepper label="Copies of shop" value={copies} onChange={setCopies} min={1} max={9} />
        </Setting>
      </Box>
      <Box title="Deploy" flush>
        <Setting title="After each merge">
          <Switch bare defaultChecked>
            After each merge
          </Switch>
        </Setting>
        <Section collapsible title="Advanced options" summary="Cache on, logs kept 30 days">
          Nothing to change here for most sites.
        </Section>
      </Box>
    </div>
  )
}
