import {
  Accordion,
  Box,
  Button,
  Dialog,
  Drawer,
  List,
  ListRow,
  Menu,
  Segmented,
  Setting,
  SortableList,
  Toast,
} from '@industrieh/ui-react'
import { useState } from 'react'

import { MotionSwitch } from '../site/motion'

const PROJECTS = [
  { name: 'shop', date: '2026-12-21', points: 14, tone: 'ok' },
  { name: 'atlas', date: '2026-12-24', points: 8, tone: 'warn' },
  { name: 'relay', date: '2026-11-30', points: 21, tone: 'ok' },
  { name: 'beacon', date: '2026-12-02', points: 5, tone: 'danger' },
] as const

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

type Project = (typeof PROJECTS)[number]

const ORDERS: Record<string, (a: Project, b: Project) => number> = {
  Name: (a, b) => a.name.localeCompare(b.name),
  Date: (a, b) => b.date.localeCompare(a.date),
  Points: (a, b) => b.points - a.points,
}

/**
 * What `@industrieh/ui-motion` moves, to try with it and without. `short`: without what folds, for a
 * page that only gives an idea of it.
 */
export function MotionSample({ short }: { short?: boolean }) {
  const [order, setOrder] = useState('Name')
  const [projects, setProjects] = useState<readonly Project[]>(PROJECTS)
  /** The project that the dialog asks about. It stays there while the dialog closes. */
  const [asked, setAsked] = useState<Project | null>(null)
  const [isDrawerOpen, setDrawerOpen] = useState(false)
  const [removed, setRemoved] = useState<string | null>(null)
  const [steps, setSteps] = useState(['Lint', 'Tests', 'Build'])

  const remove = (name: string) => {
    setProjects(projects.filter((project) => project.name !== name))
    setAsked(null)
    setRemoved(name)
  }
  const restore = () => {
    setProjects(PROJECTS)
    setRemoved(null)
  }

  return (
    <div className="flex flex-col gap-4">
      <Box flush>
        <Setting title="Motion" hint="On the whole site, to compare.">
          <MotionSwitch />
        </Setting>
      </Box>
      <Box
        flush
        level={3}
        title="Projects"
        aside={
          <Segmented
            label="Order"
            value={order}
            onChange={setOrder}
            options={Object.keys(ORDERS).map((value) => ({ value, label: value }))}
          />
        }
      >
        <List>
          {projects.toSorted(ORDERS[order]).map((project) => (
            <ListRow
              key={project.name}
              tone={project.tone}
              title={project.name}
              detail={`${project.points} points, ${day.format(new Date(project.date))}`}
              aside={
                <Button
                  size="small"
                  label={`Remove ${project.name}`}
                  onClick={() => setAsked(project)}
                >
                  Remove
                </Button>
              }
            />
          ))}
        </List>
      </Box>
      {!short && (
        <Box flush>
          <Accordion
            items={[
              { id: 'open', title: 'What opens', content: 'A little fast, then it settles.' },
              {
                id: 'close',
                title: 'What closes',
                content: 'Faster: it is no longer of interest.',
              },
            ]}
          />
        </Box>
      )}
      {!short && (
        <Box
          collapsible
          flush
          level={3}
          title="Order of the steps"
          summary={`${steps.join(', then ')}. Open it to change that.`}
        >
          <SortableList
            label="Order of the steps"
            items={steps.map((step) => ({ id: step, title: step }))}
            onReorder={setSteps}
          />
        </Box>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setDrawerOpen(true)}>Open a panel</Button>
        <Menu
          label="More"
          align="start"
          icon="chevron-down"
          items={[
            { label: 'Put everything back', icon: 'refresh', onSelect: restore },
            { label: 'Remove all', icon: 'trash', danger: true, onSelect: () => setProjects([]) },
          ]}
        >
          More
        </Menu>
      </div>

      <Dialog
        open={asked !== null}
        onClose={() => setAsked(null)}
        title={`Remove ${asked?.name}?`}
        actions={
          <>
            <Button onClick={() => setAsked(null)}>Keep</Button>
            <Button variant="danger-solid" onClick={() => asked && remove(asked.name)}>
              Remove
            </Button>
          </>
        }
      >
        Only from this list. “Put everything back” is under “More”.
      </Dialog>
      <Drawer open={isDrawerOpen} onClose={() => setDrawerOpen(false)} title="A panel">
        <p className="p-4">It comes from its side. The page behind still works.</p>
      </Drawer>
      {removed && (
        <Toast onClose={() => setRemoved(null)} action={{ label: 'Undo', onSelect: restore }}>
          {removed} removed
        </Toast>
      )}
    </div>
  )
}
