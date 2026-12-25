import {
  AppBar,
  Avatar,
  Box,
  Button,
  type NavItem,
  Select,
  Setting,
  Stepper,
  Switch,
  Timeline,
  Tooltip,
} from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop'
import { useState } from 'react'

import { Install } from '../../site/install'
import { href } from '../../site/route'

/** What the packages are, how to install them, and an app made with them. */
export function Hero() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.02em] text-balance md:text-[56px] md:leading-[60px]">
          Calm interfaces for the tools you use all day.
        </h1>
        <p className="max-w-[46ch] text-muted">
          The components of the Industrieh apps. Thin lines, soft boxes, and color only when there
          is something to say. As clean as a good work tool, as soft as the inside of a spaceship.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" href={href({ page: 'start' })}>
            Get started
          </Button>
          <Button href={href({ page: 'components' })}>Browse the components</Button>
        </div>
        <div className="flex flex-col gap-2">
          <Install />
          <p className="text-sm text-muted">In beta, for React 19 and Tailwind 4.</p>
        </div>
      </div>
      <DesktopApp />
    </section>
  )
}

/** The tickets done on each day of the sprint. The days to come have none yet. */
const DONE = [1, 0, 2, 2, 3, null, null, null, null, null]
const DAYS = DONE.map((value, i) => ({ label: String(14 + i), value }))

const PROJECTS = ['shop', 'blog', 'docs']

const VIEWS: NavItem[] = [
  { label: 'Tree', icon: 'tree' },
  { label: 'Tickets', icon: 'ticket', count: 12 },
  { label: 'Releases', icon: 'tag' },
]

/** A desktop app, built the way the guidelines say: window bar, compact bar, one panel. */
function DesktopApp() {
  const [project, setProject] = useState('shop')
  const [view, setView] = useState('Tree')
  return (
    <div
      role="figure"
      aria-label="A desktop app built with the components"
      className="overflow-hidden rounded-block border border-line bg-ground"
    >
      <WindowBar
        lights
        value={project}
        onSelect={setProject}
        addLabel="Open a project"
        tabs={PROJECTS.map((name) => ({ id: name, label: name }))}
      />
      <AppBar
        compact
        nav={VIEWS.map((item) => ({
          ...item,
          current: item.label === view,
          onSelect: () => setView(item.label),
        }))}
      >
        <Tooltip text="Undo" shortcut="z">
          <Button icon="undo" label="Undo" size="small" variant="ghost" />
        </Tooltip>
        <Avatar name="Maya Chen" />
      </AppBar>
      <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_248px]">
        <Box screen title="Sprint 1" count="day 5">
          <Timeline
            label="Sprint 1, day 5 of 10, 8 tickets done"
            caption="Today, 3 done"
            today={4}
            days={DAYS}
          />
        </Box>
        <Box title="shop#38" flush>
          <Setting title="Status">
            <Select
              label="Status"
              hideLabel
              defaultValue="blocked"
              options={[
                { value: 'progress', label: 'In progress', icon: 'clock' },
                { value: 'blocked', label: 'Blocked', icon: 'warning', tone: 'warn' },
                { value: 'done', label: 'Done', icon: 'check-circle', tone: 'ok' },
              ]}
            />
          </Setting>
          <Setting title="Points">
            <Stepper label="Points" defaultValue={3} min={1} max={13} />
          </Setting>
          <Setting title="Notify">
            <Switch bare defaultChecked>
              Notify
            </Switch>
          </Setting>
        </Box>
      </div>
    </div>
  )
}
