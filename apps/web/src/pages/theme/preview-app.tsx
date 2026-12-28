import { UiMotion } from '@industrieh/ui-motion'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Checkbox,
  Dialog,
  Drawer,
  Field,
  Figure,
  Horizon,
  Identity,
  Kbd,
  List,
  ListRow,
  Menu,
  Notice,
  Page,
  Progress,
  Segmented,
  Select,
  Setting,
  Slider,
  Stats,
  Status,
  Stepper,
  Switch,
  Tag,
  Toast,
  Tooltip,
  Tree,
  UiProvider,
} from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop'
import { CodeBlock } from '@industrieh/ui-react/docs'
import { useEffect, useState } from 'react'

import { useLinksOutside } from '../phone'
import { isWear, READY, type Wear } from './channel'

/** The page inside the preview: it wears what the editor sends, and none of the site's settings. */
export function ThemePreview() {
  const [wear, setWear] = useState<Wear | null>(null)
  useLinksOutside()

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.source === parent && e.origin === location.origin && isWear(e.data)) setWear(e.data)
    }
    addEventListener('message', listen)
    parent.postMessage(READY, location.origin)
    return () => removeEventListener('message', listen)
  }, [])

  useEffect(() => {
    if (wear) document.documentElement.dataset.theme = wear.mode
  }, [wear])

  // Nothing before the theme is there: the default one would flash.
  if (!wear) return null
  return (
    <UiProvider locale={wear.locale}>
      <style>{wear.css}</style>
      <UiMotion />
      <SampleApp />
    </UiProvider>
  )
}

const SPRINTS = [14, 18, 16, 21, 24, 22, 27, 31].map((value, i) => ({
  label: `S${i + 1}`,
  name: `Sprint ${i + 1}`,
  value,
}))

const CODE = `import { Button } from '@industrieh/ui-react'

// Every word has its color.
export const Save = () => (
  <Button variant="primary" onClick={() => save(42)}>
    Save
  </Button>
)`

type Above = 'dialog' | 'drawer' | 'toast' | null

/** A small app that holds every variable of a theme at least once. */
function SampleApp() {
  const [above, setAbove] = useState<Above>(null)
  const close = () => setAbove(null)
  return (
    <>
      <AppBar
        name="atlas"
        homeHref="#"
        nav={[
          { label: 'Overview', href: '#', current: true },
          { label: 'Tickets', href: '#', count: 12 },
          { label: 'Team', href: '#' },
        ]}
      >
        <Avatar name="Maya Chen" />
      </AppBar>
      <Page
        title="Sprint 8"
        note="Day 4 of 10"
        action={
          <>
            <Menu
              label="Sprint actions"
              items={[
                { label: 'Rename', icon: 'edit', shortcut: 'r' },
                { label: 'Export', icon: 'download' },
                { label: 'Merge', icon: 'merge', disabled: true },
                'separator',
                { label: 'Delete', icon: 'trash', danger: true },
              ]}
            />
            <Button variant="primary" icon="plus">
              New ticket
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Notice
            tone="warn"
            title="A ticket is blocked"
            action={<Button size="small">Open</Button>}
          >
            Search the catalog waits for an API key.
          </Notice>
          <div className="grid gap-4 md:grid-cols-2">
            <Box screen title="Points per sprint">
              <Figure value={31} label="points done" trend="+4 since sprint 7" />
              <Horizon data={SPRINTS} unit="points" />
            </Box>
            <Tickets />
          </div>
          <Stats
            label="The sprint"
            items={[
              { label: 'Done', value: 8, tone: 'ok', icon: 'check-circle' },
              { label: 'Blocked', value: 1, tone: 'warn', icon: 'warning' },
              { label: 'Failed', value: 2, tone: 'danger', icon: 'error' },
              { label: 'Days left', value: 6 },
            ]}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Settings />
            <div className="flex min-w-0 flex-col gap-4">
              <OnTop onOpen={setAbove} />
              <Box title="Teams">
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <Identity color={1}>Atlas</Identity>
                  <Identity color={2}>Harbor</Identity>
                  <Identity color={3}>Meridian</Identity>
                  <Identity color={4}>Summit</Identity>
                  <Identity color={5}>Delta</Identity>
                </div>
              </Box>
              <Notice tone="ok" title="Version 2.4 is online" />
              <Notice tone="danger" title="The last build failed" />
            </div>
          </div>
          <Branches />
          <CodeBlock title="save.tsx" code={CODE} />
          <div className="overflow-hidden rounded-block border border-line">
            <WindowBar
              lights
              addLabel="Open a project"
              value="shop"
              onClose={() => {}}
              tabs={[
                { id: 'shop', label: 'shop' },
                { id: 'blog', label: 'blog' },
              ]}
            />
          </div>
        </div>
      </Page>
      <Opened above={above} onClose={close} />
    </>
  )
}

function Tickets() {
  return (
    <Box title="Tickets" count={12} flush footer={<Button size="small">Show all</Button>}>
      <div className="px-4 pt-4 pb-2">
        <Progress
          label="19 points out of 31"
          total={31}
          parts={[
            { value: 19, tone: 'ok' },
            { value: 4, tone: 'warn' },
            { value: 2, tone: 'danger' },
          ]}
        />
      </div>
      <List>
        <ListRow
          href="#"
          tone="ok"
          icon="check-circle"
          title="Add an RSS feed"
          tags={<Tag tone="ok">Done</Tag>}
          detail="blog#12"
        />
        <ListRow
          href="#"
          tone="warn"
          icon="warning"
          title="Search the catalog"
          tags={<Tag tone="warn">Blocked</Tag>}
          detail="shop#38"
        />
        <ListRow
          href="#"
          tone="danger"
          icon="error"
          title="Send the invoices"
          tags={<Tag tone="danger">Failed</Tag>}
          detail="shop#41"
        />
        <ListRow href="#" tone="muted" icon="clock" title="Sort by price" detail="shop#45" />
      </List>
    </Box>
  )
}

function Settings() {
  const [view, setView] = useState('list')
  return (
    <Box title="Settings" flush>
      <Setting title="View">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: 'list', label: 'List' },
            { value: 'board', label: 'Board' },
          ]}
        />
      </Setting>
      <Setting title="Sort">
        <Select
          label="Sort"
          hideLabel
          defaultValue="Priority"
          options={['Priority', 'Date', 'Name']}
        />
      </Setting>
      <Setting title="Length" hint="In days">
        <Stepper label="Length" defaultValue={10} min={1} max={30} />
      </Setting>
      <Setting title="Tell me when it is done">
        <Switch bare defaultChecked>
          Tell me when it is done
        </Switch>
      </Setting>
      <Setting title="Close old tickets">
        <Switch bare>Close old tickets</Switch>
      </Setting>
      <div className="flex flex-col gap-4 p-4">
        <Slider label="Goal" defaultValue={30} max={50} unit=" points" />
        <Field label="Name" defaultValue="Sprint 8" hint="Shown to the whole team." />
        <Field label="Address" defaultValue="atlas" error="This address is taken." />
        <Checkbox label="Share it with the other teams" defaultChecked />
        <Checkbox label="Weekly report" />
      </div>
    </Box>
  )
}

/** What opens above the page, one button each. */
function OnTop({ onOpen }: { onOpen: (above: Above) => void }) {
  return (
    <Box title="Above the page">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => onOpen('drawer')}>Drawer</Button>
        <Button onClick={() => onOpen('toast')}>Toast</Button>
        <Tooltip text="A tooltip" shortcut="?">
          <Button variant="ghost">Tooltip</Button>
        </Tooltip>
        <Button variant="danger" onClick={() => onOpen('dialog')}>
          Dialog
        </Button>
        <Kbd>Esc</Kbd>
      </div>
    </Box>
  )
}

function Branches() {
  const [selected, setSelected] = useState<string | null>('c')
  return (
    <Box screen title="Branches" flush>
      <Tree
        label="Branches"
        columns={['Main', 'Release', 'Feature']}
        selected={selected}
        onSelect={setSelected}
        nodes={[
          { id: 'm', parent: null, column: 0, icon: 'shape-target', title: 'main' },
          { id: 'r', parent: 'm', column: 1, icon: 'shape-triangle', title: 'release/2.4' },
          {
            id: 'c',
            parent: 'r',
            column: 2,
            icon: 'shape-star',
            title: 'feat/checkout',
            detail: <Status tone="ok">Ready</Status>,
          },
          {
            id: 'b',
            parent: 'r',
            column: 2,
            icon: 'shape-diamond',
            title: 'fix/cart-total',
            detail: <Status tone="warn">Behind</Status>,
          },
        ]}
      />
    </Box>
  )
}

function Opened({ above, onClose }: { above: Above; onClose: () => void }) {
  return (
    <>
      <Dialog
        open={above === 'dialog'}
        onClose={onClose}
        title="Delete sprint 8?"
        actions={
          <>
            <Button onClick={onClose}>Keep</Button>
            <Button variant="danger-solid" onClick={onClose}>
              Delete
            </Button>
          </>
        }
      >
        Its 12 tickets go back to the backlog.
      </Dialog>
      <Drawer open={above === 'drawer'} onClose={onClose} title="shop#38">
        <p className="px-4 pt-4 pb-3 font-medium">Search the catalog</p>
        <Setting title="Points">
          <Stepper label="Points" defaultValue={3} min={1} max={13} />
        </Setting>
        <Setting title="Blocked">
          <Switch bare defaultChecked>
            Blocked
          </Switch>
        </Setting>
      </Drawer>
      {above === 'toast' && (
        <Toast onClose={onClose} action={{ label: 'Undo', onSelect: onClose }}>
          Ticket done
        </Toast>
      )}
    </>
  )
}
