import {
  Accordion,
  AppBar,
  Avatar,
  Board,
  Box,
  Button,
  Checkbox,
  Combobox,
  Counter,
  DateField,
  Dial,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Figure,
  Filters,
  HealthBars,
  Horizon,
  Icon,
  type IconName,
  icons,
  Kbd,
  List,
  ListRow,
  Logo,
  Menu,
  Notice,
  Progress,
  SaveBar,
  Segmented,
  Select,
  Setting,
  Slider,
  Stats,
  Status,
  Stepper,
  Switch,
  Tabs,
  Tag,
  Timeline,
  Toast,
  Tooltip,
  Tree,
} from '@industrieh/ui-react'
import { Launch, WindowBar } from '@industrieh/ui-react/desktop'
import { type ReactNode, useState } from 'react'

interface Example {
  name: string
  /** When to use it. */
  use: string
  Demo: () => ReactNode
}

interface Group {
  id: string
  title: string
  examples: Example[]
}

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3">{children}</div>
)

const Fields = ({ children }: { children: ReactNode }) => (
  <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">{children}</div>
)

const BRANCHES = [
  'main',
  'release/2.4',
  'feat/checkout',
  'feat/search',
  'fix/cart-total',
  'fix/footer',
]

function MenuDemo() {
  const [last, setLast] = useState('nothing')
  return (
    <Row>
      <Menu
        label="Ticket actions"
        align="start"
        items={[
          {
            label: 'Open',
            icon: 'arrow-right',
            shortcut: 'o',
            onSelect: () => setLast('Open'),
          },
          { label: 'Attach to a branch', icon: 'branch', onSelect: () => setLast('Attach') },
          { label: 'Merge', icon: 'merge', disabled: true },
          'separator',
          { label: 'Delete', icon: 'trash', danger: true, onSelect: () => setLast('Delete') },
        ]}
      />
      <Menu
        label="Sort"
        align="start"
        icon="chevron-down"
        items={[{ label: 'By date' }, { label: 'By name' }]}
      >
        Sort
      </Menu>
      <span className="text-muted">Last choice: {last}</span>
    </Row>
  )
}

function DialogDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Row>
        <Button variant="danger" icon="trash" onClick={() => setOpen(true)}>
          Delete the project
        </Button>
      </Row>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete shop?"
        actions={
          <>
            <Button onClick={() => setOpen(false)}>Keep</Button>
            <Button variant="danger-solid" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </>
        }
      >
        The branch tags will be lost. The git repository does not change.
      </Dialog>
    </>
  )
}

function ToastDemo() {
  const [shown, setShown] = useState(false)
  return (
    <Row>
      <Button onClick={() => setShown(true)}>Move the ticket</Button>
      {shown && (
        <Toast
          duration={6000}
          onClose={() => setShown(false)}
          action={{ label: 'Undo', onSelect: () => setShown(false) }}
        >
          shop#44 moved to In progress
        </Toast>
      )}
    </Row>
  )
}

function DrawerDemo() {
  return (
    <div className="max-w-[400px]">
      <Drawer open inline onClose={() => {}} title="shop#38">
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
      </Drawer>
    </div>
  )
}

const START = [
  { id: '44', code: 'shop#44', column: 'todo', title: 'Show the delivery date', who: '' },
  {
    id: '41',
    code: 'shop#41',
    column: 'progress',
    title: 'Pay with a saved card',
    who: 'Maya Chen',
  },
  {
    id: '38',
    code: 'shop#38',
    column: 'blocked',
    title: 'Search the catalog',
    who: 'Maya Chen',
    note: 'Waiting for access',
    noteTone: 'warn' as const,
  },
  { id: '35', code: 'shop#35', column: 'done', title: 'Cart badge', who: 'Noah Reed' },
]

function BoardDemo() {
  const [cards, setCards] = useState(START)
  return (
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'To do' },
        { id: 'progress', label: 'In progress', icon: 'clock' },
        { id: 'blocked', label: 'Blocked', tone: 'warn' },
        { id: 'done', label: 'Done', tone: 'ok' },
      ]}
      cards={cards}
      onMove={(id, column) => setCards(cards.map((c) => (c.id === id ? { ...c, column } : c)))}
    />
  )
}

function TreeDemo() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <Box screen title="Branches" flush>
      <Tree
        label="Branches"
        columns={['Main', 'Release', 'Feature', 'Bug']}
        selected={selected}
        onSelect={setSelected}
        nodes={[
          { id: 'm', parent: null, column: 0, icon: 'shape-target', title: 'main' },
          {
            id: 'r',
            parent: 'm',
            column: 1,
            icon: 'shape-triangle',
            prefix: 'release/',
            title: '2.4',
          },
          {
            id: 'c',
            parent: 'r',
            column: 2,
            icon: 'shape-star',
            prefix: 'feat/',
            title: 'checkout',
            detail: <Status tone="ok">Ready</Status>,
          },
          {
            id: 'b',
            parent: 'r',
            column: 3,
            icon: 'shape-diamond',
            prefix: 'fix/',
            title: 'cart-total',
            detail: <Status tone="warn">Behind</Status>,
          },
        ]}
      />
    </Box>
  )
}

export const groups: Group[] = [
  {
    id: 'actions',
    title: 'Actions',
    examples: [
      {
        name: 'Button',
        use: 'Starts with a verb. One primary per screen, never green.',
        Demo: () => (
          <Row>
            <Button variant="primary" icon="plus">
              Create a ticket
            </Button>
            <Button icon="refresh">Sync</Button>
            <Button variant="ghost">Cancel</Button>
            <Button variant="danger">Delete</Button>
            <Button busy icon="refresh">
              Sending
            </Button>
            <Button disabled>Unavailable</Button>
          </Row>
        ),
      },
      {
        name: 'Tooltip',
        use: 'The name of a button without text, and its key. Never important information.',
        Demo: () => (
          <Row>
            <Tooltip text="Fetch everything" shortcut="R">
              <Button icon="refresh" label="Fetch everything" />
            </Tooltip>
            <Tooltip text="Undo" shortcut="z">
              <Button icon="undo" label="Undo" />
            </Tooltip>
          </Row>
        ),
      },
      { name: 'Menu', use: 'The secondary actions of an item.', Demo: MenuDemo },
      {
        name: 'Segmented',
        use: 'Two to four short choices, one of them always on.',
        Demo: () => (
          <Row>
            <Segmented
              label="View"
              options={[
                { value: 'cards', label: 'Cards' },
                { value: 'board', label: 'Board' },
                { value: 'table', label: 'Table' },
              ]}
            />
            <Segmented
              label="Filter"
              variant="filter"
              options={[
                { value: 'all', label: 'All', count: 12 },
                { value: 'free', label: 'No branch', count: 8 },
              ]}
            />
          </Row>
        ),
      },
      {
        name: 'Filters',
        use: 'Sums up states and lets you highlight one.',
        Demo: () => (
          <Filters
            label="States"
            options={[
              { value: 'ok', label: '2 ready', tone: 'ok' },
              { value: 'warn', label: '1 behind', tone: 'warn' },
            ]}
          />
        ),
      },
    ],
  },
  {
    id: 'fields',
    title: 'Fields',
    examples: [
      {
        name: 'Field',
        use: 'A text to type. The error replaces the hint and says how to fix it.',
        Demo: () => (
          <Fields>
            <Field label="Project name" hint="Shown in the tab." defaultValue="shop" />
            <Field label="Domain" error="Add an extension, like .com" defaultValue="wargameapp" />
            <Field label="Search" icon="search" shortcut="/" placeholder="Find a ticket" />
          </Fields>
        ),
      },
      {
        name: 'Select',
        use: 'A choice in a short list. The icon tells the kind or the state.',
        Demo: () => (
          <Fields>
            <Select
              label="Status"
              defaultValue="blocked"
              options={[
                { value: 'todo', label: 'To do', icon: 'circle', tone: 'muted' },
                { value: 'blocked', label: 'Blocked', icon: 'warning', tone: 'warn' },
                { value: 'done', label: 'Done', icon: 'check-circle', tone: 'ok' },
              ]}
            />
            <Select label="Team" placeholder="Choose a team" options={['Web', 'Mobile']} />
          </Fields>
        ),
      },
      {
        name: 'Combobox',
        use: 'A choice in a long list, by typing the first letters.',
        Demo: () => (
          <Fields>
            <Combobox
              label="Branch"
              options={BRANCHES}
              placeholder="feat/…"
              hint="Out of 6 branches."
            />
            <Combobox label="Parent" options={BRANCHES} error="Choose a release branch." />
          </Fields>
        ),
      },
      {
        name: 'DateField',
        use: 'A date, typed or picked in a calendar.',
        Demo: () => (
          <Fields>
            <DateField label="Sprint end" defaultValue="2026-12-27" min="2026-12-14" />
            <DateField label="Delivery" hint="Empty until it is known." />
          </Fields>
        ),
      },
      {
        name: 'Checkbox and Switch',
        use: 'Checkbox to select, Switch for a setting that applies right away.',
        Demo: () => (
          <div className="flex max-w-[420px] flex-col gap-3">
            <Checkbox label="shop#44" defaultChecked />
            <Checkbox label="The whole sprint" partial />
            <Switch defaultChecked>Fetch every 5 minutes</Switch>
            <Switch>Publish release notes</Switch>
          </div>
        ),
      },
      {
        name: 'Slider and Stepper',
        use: 'Slider for a continuous setting, Stepper to move step by step.',
        Demo: () => (
          <div className="flex max-w-[420px] flex-col gap-4">
            <Slider label="Volume" defaultValue={40} unit="%" />
            <Row>
              <Stepper
                label="Zoom"
                defaultValue={100}
                min={50}
                max={150}
                step={10}
                unit="%"
                reset={100}
              />
            </Row>
          </div>
        ),
      },
    ],
  },
  {
    id: 'messages',
    title: 'Messages',
    examples: [
      {
        name: 'Status and Tag',
        use: 'A state in one or two words. Color never comes alone.',
        Demo: () => (
          <Row>
            <Status tone="ok">Online</Status>
            <Status tone="warn">To check</Status>
            <Status tone="danger">Down</Status>
            <Status tone="muted">To do</Status>
            <Tag>v2.4.0</Tag>
            <Tag tone="ok">Published</Tag>
            <Counter>12</Counter>
            <Kbd>z</Kbd>
            <Avatar name="Maya Chen" />
            <Avatar />
          </Row>
        ),
      },
      {
        name: 'Notice',
        use: 'In the page: what is happening, then what to do. One per screen.',
        Demo: () => (
          <div className="flex flex-col gap-3">
            <Notice tone="warn" title="2 branches are behind." action={<Button>Rebase</Button>}>
              release/2.4 has moved since yesterday.
            </Notice>
            <Notice tone="danger" title="The repository does not answer.">
              Check your connection, then fetch again.
            </Notice>
          </div>
        ),
      },
      { name: 'Toast', use: 'Confirms an action and lets you undo it.', Demo: ToastDemo },
      { name: 'Dialog', use: 'Only for a permanent deletion.', Demo: DialogDemo },
      {
        name: 'SaveBar',
        use: 'Appears on the first change in a settings page.',
        Demo: () => (
          <SaveBar onDiscard={() => {}} onSave={() => {}}>
            2 unsaved changes
          </SaveBar>
        ),
      },
      {
        name: 'EmptyState',
        use: 'Says there is nothing, then the first thing to do.',
        Demo: () => (
          <Box>
            <EmptyState title="No tickets yet" action={<Button>Create a ticket</Button>}>
              GitHub tickets will show up here.
            </EmptyState>
          </Box>
        ),
      },
    ],
  },
  {
    id: 'boxes',
    title: 'Boxes and lists',
    examples: [
      {
        name: 'Box and List',
        use: 'A thin line, a header, some content. Never a box inside a box.',
        Demo: () => (
          <Box title="Systems" count={3} flush aside={<Button size="small">Restart all</Button>}>
            <List>
              <ListRow
                tone="ok"
                title="Website"
                href="#boxes"
                detail="Answers in 120 ms"
                aside="2 min ago"
              />
              <ListRow tone="warn" title="Email" detail="2 messages to resend" aside="5 min ago" />
              <ListRow
                tone="ok"
                title="Database"
                tags={<Tag>Paris</Tag>}
                detail="Backed up last night"
                aside={
                  <HealthBars label="7 days" days={['ok', 'ok', 'ok', 'warn', 'ok', 'ok', 'ok']} />
                }
              />
            </List>
          </Box>
        ),
      },
      {
        name: 'Stats and Progress',
        use: 'Two to six numbers of the same kind. The bar always comes with a number.',
        Demo: () => (
          <div className="flex flex-col gap-4">
            <Stats
              label="Tickets"
              items={[
                { label: 'To do', value: 5 },
                { label: 'Blocked', value: 1, tone: 'warn' },
                { label: 'Done', value: 2, tone: 'ok' },
              ]}
            />
            <Progress
              label="8 points out of 25"
              total={25}
              parts={[
                { value: 5, tone: 'ok' },
                { value: 3, tone: 'warn' },
                { value: 9, tone: 'muted' },
              ]}
            />
          </div>
        ),
      },
      {
        name: 'Tabs',
        use: 'Contents of the same level, one visible at a time.',
        Demo: () => (
          <Tabs
            label="Branch"
            items={[
              { id: 'commits', label: 'Commits', count: 4, content: <p>4 commits to merge.</p> },
              { id: 'tickets', label: 'Tickets', count: 1, content: <p>shop#41 is linked.</p> },
            ]}
          />
        ),
      },
      {
        name: 'Accordion',
        use: 'A list where one row opens at a time.',
        Demo: () => (
          <Box flush>
            <Accordion
              defaultValue="a"
              items={[
                {
                  id: 'a',
                  title: 'feat/search',
                  aside: '3 commits',
                  content: <Button>Rebase</Button>,
                },
                {
                  id: 'b',
                  title: 'fix/footer',
                  aside: '1 commit',
                  content: <Button>Rebase</Button>,
                },
              ]}
            />
          </Box>
        ),
      },
      {
        name: 'Drawer',
        use: 'The details of an item, on the right, without leaving the page.',
        Demo: DrawerDemo,
      },
    ],
  },
  {
    id: 'instruments',
    title: 'Instruments',
    examples: [
      {
        name: 'Horizon and Figure',
        use: 'Three to nine values over time. One per screen, in a Box screen.',
        Demo: () => (
          <Box screen title="Visits">
            <Figure value={12480} label="visits this week" trend="Up 8% on last week" />
            <Horizon
              unit="visits"
              data={[
                { label: 'Mon', value: 1640 },
                { label: 'Tue', value: 1720 },
                { label: 'Wed', value: 1980 },
                { label: 'Thu', value: 1510 },
                { label: 'Fri', value: 2240 },
                { label: 'Sat', value: 1890 },
                { label: 'Sun', value: 1500 },
              ]}
            />
          </Box>
        ),
      },
      {
        name: 'Timeline',
        use: 'A period laid on the horizon: done, in progress, to come.',
        Demo: () => (
          <Box screen title="Sprint 1">
            <Timeline
              label="Sprint 1, day 4 of 10, 5 tickets done"
              caption="Today, 2 done"
              today={3}
              days={[1, 0, 2, 2, null, null, null, null, null, null].map((value, i) => ({
                label: String(14 + i),
                value,
              }))}
            />
          </Box>
        ),
      },
      {
        name: 'Dial',
        use: 'The important setting of a screen.',
        Demo: () => (
          <div className="max-w-[260px]">
            <Dial label="Range" unit="km" defaultValue={40} />
          </div>
        ),
      },
    ],
  },
  {
    id: 'desktop',
    title: 'Desktop',
    examples: [
      {
        name: 'WindowBar',
        use: 'The bar of a Tauri window: one tab per project. In ui-react/desktop.',
        Demo: () => (
          <WindowBar
            lights
            addLabel="Open a project"
            value="shop"
            onClose={() => {}}
            tabs={[
              { id: 'shop', label: 'shop' },
              { id: 'calc', label: 'calc40k', state: 'busy' },
            ]}
          />
        ),
      },
      {
        name: 'Launch',
        use: 'The launch screen of an app. In ui-react/desktop.',
        Demo: () => (
          <Launch
            hero
            title="orbit"
            text="Keep your branches tidy."
            points={['shop', 'calc40k', 'starmap']}
          >
            <Button variant="primary" icon="folder">
              Open a project
            </Button>
          </Launch>
        ),
      },
      {
        name: 'Board',
        use: 'Cards sorted by step, moved by dragging or with the keyboard.',
        Demo: BoardDemo,
      },
      { name: 'Tree', use: 'Objects attached to each other.', Demo: TreeDemo },
    ],
  },
  {
    id: 'logo',
    title: 'Logo and icons',
    examples: [
      {
        name: 'Logo',
        use: 'The visor skull, next to the name of the app.',
        Demo: () => (
          <Row>
            <Logo size={64} />
            <Logo name="orbit" />
          </Row>
        ),
      },
      {
        name: 'Another logo',
        use: 'AppBar and WindowBar take the logo of any app. It gets the height of the skull.',
        Demo: () => {
          const logo = (
            <svg viewBox="0 0 40 24" fill="currentColor" aria-hidden>
              <path d="M0 24 14 0l8 14 4-6 14 16Z" />
            </svg>
          )
          return (
            <div className="flex flex-col gap-4">
              <AppBar name="acme" logo={logo} />
              <WindowBar
                logo={logo}
                addLabel="Open a project"
                value="shop"
                tabs={[{ id: 'shop', label: 'shop' }]}
              />
            </div>
          )
        },
      },
      {
        name: 'Icon',
        use: 'A 16px grid, with a 1.5 stroke. Solid shapes tell the kind of an object.',
        Demo: () => (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
            {(Object.keys(icons) as IconName[]).map((name) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <Icon name={name} />
                <span className="text-muted">{name}</span>
              </li>
            ))}
          </ul>
        ),
      },
    ],
  },
]
