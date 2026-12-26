import {
  Avatar,
  Board,
  type BoardCard,
  Box,
  Button,
  Checkbox,
  Combobox,
  Counter,
  DateField,
  Dial,
  Field,
  Figure,
  Filters,
  Horizon,
  Kbd,
  Menu,
  Notice,
  Segmented,
  Slider,
  Stats,
  Status,
  Switch,
  Tag,
  Toast,
  Tooltip,
} from '@industrieh/ui-react'
import { type ReactNode, useState } from 'react'

import type { PageId } from '../../catalog'
import { href } from '../../site/route'
import { Heading } from './heading'
import { ReleasePoints } from './release-points'

/** The components at work, side by side. */
export function Tiles() {
  return (
    <section className="flex flex-col gap-8">
      <Heading title="Every piece, live">
        Not pictures: the real components. Click, type, drag, use the keyboard. Each one opens on
        its page, with its code.
      </Heading>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ButtonsTile />
        <Tile title="Dial" id="dial">
          <div className="mx-auto max-w-[220px]">
            <Dial label="Range" unit="km" defaultValue={40} />
          </div>
        </Tile>
        <FieldsTile />
        <Tile title="Visits" id="horizon-figure" columns={2} screen>
          <Figure value={12480} label="visits this week" trend="Up 8% on last week" />
          <Horizon unit="visits" data={VISITS} />
        </Tile>
        <SettingsTile />
        <NoticeTile />
        <StatesTile />
        <Tile title="Stats and Progress" id="stats-progress" columns={2} flush>
          <Stats
            label="Tickets"
            items={[
              { label: 'To do', value: 5 },
              { label: 'Blocked', value: 1, tone: 'warn' },
              { label: 'Done', value: 2, tone: 'ok' },
            ]}
          />
          <div className="p-4">
            <ReleasePoints />
          </div>
        </Tile>
        <BoardTile />
      </div>
    </section>
  )
}

/** How many columns of the grid a tile takes, where it has several. */
const COLUMNS = {
  1: undefined,
  2: 'md:col-span-2',
  3: 'md:col-span-2 lg:col-span-3',
}

/** One component, live, with a way to its page. */
function Tile({
  title,
  id,
  columns = 1,
  screen,
  flush,
  children,
}: {
  title: string
  id: PageId
  columns?: keyof typeof COLUMNS
  screen?: boolean
  flush?: boolean
  children: ReactNode
}) {
  return (
    <Box
      title={title}
      level={3}
      screen={screen}
      flush={flush}
      className={COLUMNS[columns]}
      aside={
        <Button
          size="small"
          variant="ghost"
          icon="arrow-right"
          href={href({ page: 'components', id })}
          label={`Open ${title}`}
        />
      }
    >
      {children}
    </Box>
  )
}

function ButtonsTile() {
  return (
    <Tile title="Buttons and menus" id="button" columns={2}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" icon="plus">
            Create a ticket
          </Button>
          <Button icon="refresh">Sync</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="danger" icon="trash">
            Delete
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip text="Fetch everything" shortcut="R">
            <Button icon="refresh" label="Fetch everything" />
          </Tooltip>
          <Tooltip text="Undo" shortcut="z">
            <Button icon="undo" label="Undo" />
          </Tooltip>
          <Menu
            label="Ticket actions"
            align="start"
            items={[
              { label: 'Open', icon: 'arrow-right', shortcut: 'o' },
              { label: 'Attach to a branch', icon: 'branch' },
              'separator',
              { label: 'Delete', icon: 'trash', danger: true },
            ]}
          />
          <Segmented
            label="View"
            options={[
              { value: 'cards', label: 'Cards' },
              { value: 'board', label: 'Board' },
              { value: 'table', label: 'Table' },
            ]}
          />
        </div>
        <Segmented
          label="Filter"
          variant="filter"
          options={[
            { value: 'all', label: 'All', count: 12 },
            { value: 'mine', label: 'Mine', count: 4 },
            { value: 'free', label: 'No branch', count: 8 },
          ]}
        />
        <Filters
          label="States"
          options={[
            { value: 'ok', label: '2 ready', tone: 'ok' },
            { value: 'warn', label: '1 behind', tone: 'warn' },
          ]}
        />
      </div>
    </Tile>
  )
}

const BRANCHES = [
  'main',
  'release/2.4',
  'feat/checkout',
  'feat/search',
  'fix/cart-total',
  'fix/footer',
]

function FieldsTile() {
  return (
    <Tile title="Fields" id="field">
      <div className="flex flex-col gap-3">
        <Field label="Search" icon="search" shortcut="/" placeholder="Find a ticket" />
        <Combobox label="Branch" options={BRANCHES} placeholder="feat/…" />
        <DateField label="Sprint end" defaultValue="2026-12-27" />
      </div>
    </Tile>
  )
}

const VISITS = [
  { label: 'Mon', value: 1640 },
  { label: 'Tue', value: 1720 },
  { label: 'Wed', value: 1980 },
  { label: 'Thu', value: 1510 },
  { label: 'Fri', value: 2240 },
  { label: 'Sat', value: 1890 },
  { label: 'Sun', value: 1500 },
]

function SettingsTile() {
  // Neither: only some of its tickets are checked, until a click.
  const [sprint, setSprint] = useState<boolean>()
  return (
    <Tile title="Settings" id="checkbox-switch">
      <div className="flex flex-col gap-4">
        <Switch defaultChecked>Fetch every 5 minutes</Switch>
        <Checkbox
          label="The whole sprint"
          checked={sprint === true}
          partial={sprint === undefined}
          onChange={(e) => setSprint(e.target.checked)}
        />
        <Slider label="Volume" defaultValue={40} unit="%" />
      </div>
    </Tile>
  )
}

/** A change to make, then to take back from the toast. */
function NoticeTile() {
  const [behind, setBehind] = useState(true)
  const [toast, setToast] = useState(false)

  const rebase = () => {
    setBehind(false)
    setToast(true)
  }
  const undo = () => {
    setBehind(true)
    setToast(false)
  }

  return (
    <Tile title="Notice and Toast" id="notice" columns={2}>
      <div className="flex flex-col gap-3">
        {behind ? (
          <Notice
            tone="warn"
            title="2 branches are behind."
            action={<Button onClick={rebase}>Rebase</Button>}
          >
            release/2.4 has moved since yesterday.
          </Notice>
        ) : (
          <Notice tone="ok" title="Every branch is up to date.">
            Rebased a moment ago.
          </Notice>
        )}
        <p className="text-sm text-muted">
          Rebase, then undo: a reversible action happens right away, and a toast offers to take it
          back.
        </p>
      </div>
      {toast && (
        <Toast
          duration={20000}
          onClose={() => setToast(false)}
          action={{ label: 'Undo', onSelect: undo }}
        >
          2 branches rebased
        </Toast>
      )}
    </Tile>
  )
}

function StatesTile() {
  return (
    <Tile title="States" id="status-tag">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <Status tone="ok">Online</Status>
          <Status tone="warn">To check</Status>
          <Status tone="danger">Down</Status>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tag>v2.4.0</Tag>
          <Tag tone="ok">Published</Tag>
          <Counter>12</Counter>
          <Kbd>z</Kbd>
          <Avatar name="Maya Chen" />
          <Avatar name="Noah Reed" />
        </div>
      </div>
    </Tile>
  )
}

const TICKETS: BoardCard[] = [
  // Nobody has it yet: an empty circle.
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
    column: 'progress',
    title: 'Search the catalog',
    who: 'Noah Reed',
    note: 'Waiting for access',
    noteTone: 'warn',
  },
  { id: '35', code: 'shop#35', column: 'done', title: 'Cart badge', who: 'Noah Reed' },
]

function BoardTile() {
  const [tickets, setTickets] = useState(TICKETS)
  return (
    <Tile title="Board" id="board" columns={3}>
      <Board
        label="Tickets"
        columns={[
          { id: 'todo', label: 'To do' },
          { id: 'progress', label: 'In progress', icon: 'clock' },
          { id: 'done', label: 'Done', tone: 'ok' },
        ]}
        cards={tickets}
        onMove={(id, column) =>
          setTickets(tickets.map((ticket) => (ticket.id === id ? { ...ticket, column } : ticket)))
        }
      />
    </Tile>
  )
}
