import {
  AppBar,
  Avatar,
  Box,
  Button,
  Drawer,
  Filters,
  List,
  ListRow,
  Page,
  Progress,
  Select,
  Setting,
  Stepper,
  Switch,
  Toast,
} from '@industrieh/ui-react'
import { useState } from 'react'

type State = 'progress' | 'blocked' | 'done'

interface Ticket {
  id: string
  title: string
  points: number
  state: State
}

const STATES = {
  progress: { label: 'In progress', icon: 'clock', tone: 'muted' },
  blocked: { label: 'Blocked', icon: 'warning', tone: 'warn' },
  done: { label: 'Done', icon: 'check-circle', tone: 'ok' },
} as const

const TICKETS: Ticket[] = [
  { id: 'shop#38', title: 'Search the catalog', points: 3, state: 'blocked' },
  { id: 'shop#44', title: 'Show the delivery date', points: 2, state: 'progress' },
  { id: 'shop#45', title: 'Sort by price', points: 1, state: 'progress' },
  { id: 'docs#7', title: 'Explain the API keys', points: 5, state: 'progress' },
  { id: 'blog#12', title: 'Add an RSS feed', points: 2, state: 'done' },
]

const inState = (tickets: Ticket[], state: State) =>
  tickets.filter((ticket) => ticket.state === state)

const pointsOf = (tickets: Ticket[]) => tickets.reduce((sum, ticket) => sum + ticket.points, 0)

/** A small app that works, for the phone of the home page: a list, details, a change to undo. */
export function PhoneApp() {
  const [page, setPage] = useState('Tickets')
  const [tickets, setTickets] = useState(TICKETS)
  /** The id of the ticket whose details are open. */
  const [openId, setOpenId] = useState<string | null>(null)
  const open = tickets.find(({ id }) => id === openId)
  /** The ticket that was just done, as it was, for as long as it can be undone. */
  const [before, setBefore] = useState<Ticket | null>(null)

  const change = (id: string, next: Partial<Ticket>) =>
    setTickets(tickets.map((ticket) => (ticket.id === id ? { ...ticket, ...next } : ticket)))

  const finish = (ticket: Ticket) => {
    setBefore(ticket)
    change(ticket.id, { state: 'done' })
    setOpenId(null)
  }

  return (
    <>
      <AppBar
        name="atlas"
        homeHref="#"
        nav={['Tickets', 'Settings'].map((label) => ({
          label,
          current: label === page,
          count: label === 'Tickets' ? tickets.length - inState(tickets, 'done').length : undefined,
          onSelect: () => {
            setPage(label)
            setOpenId(null)
          },
        }))}
      >
        <Avatar name="Maya Chen" />
      </AppBar>

      {page === 'Tickets' ? (
        <Sprint tickets={tickets} openId={openId} onOpen={setOpenId} />
      ) : (
        <Settings />
      )}

      <Details
        ticket={open}
        onChange={(next) => open && change(open.id, next)}
        onFinish={() => open && finish(open)}
        onClose={() => setOpenId(null)}
      />

      {before && (
        <Toast
          duration={20000}
          onClose={() => setBefore(null)}
          action={{
            label: 'Undo',
            onSelect: () => {
              change(before.id, { state: before.state })
              setBefore(null)
            },
          }}
        >
          Ticket done
        </Toast>
      )}
    </>
  )
}

/** The first page: where the sprint stands, then its tickets. */
function Sprint({
  tickets,
  openId,
  onOpen,
}: {
  tickets: Ticket[]
  openId: string | null
  onOpen: (id: string) => void
}) {
  /** The only state to show, or null for all of them. */
  const [filter, setFilter] = useState<string | null>(null)
  const total = pointsOf(tickets)
  const done = pointsOf(inState(tickets, 'done'))
  const shown = tickets.filter(({ state }) => !filter || state === filter)
  return (
    <Page title="Sprint 1" note={`${done} points out of ${total}`}>
      <Progress
        label=""
        className="w-full"
        total={total}
        parts={[
          { value: done, tone: 'ok' },
          { value: pointsOf(inState(tickets, 'blocked')), tone: 'warn' },
        ]}
      />
      <Filters
        label="States"
        value={filter}
        onChange={setFilter}
        options={(['progress', 'blocked', 'done'] as const).map((state) => ({
          value: state,
          label: `${inState(tickets, state).length} ${STATES[state].label.toLowerCase()}`,
          tone: STATES[state].tone,
          icon: STATES[state].icon,
        }))}
      />
      <Box title="Tickets" flush>
        <List>
          {shown.map(({ id, title, state, points }) => (
            <ListRow
              key={id}
              tone={STATES[state].tone}
              icon={STATES[state].icon}
              title={title}
              selected={id === openId}
              onSelect={() => onOpen(id)}
              aside={points === 1 ? '1 point' : `${points} points`}
            />
          ))}
        </List>
      </Box>
    </Page>
  )
}

function Settings() {
  return (
    <Page title="Settings">
      <Box title="Notifications" flush>
        <Setting title="A ticket is blocked">
          <Switch bare defaultChecked>
            A ticket is blocked
          </Switch>
        </Setting>
        <Setting title="The sprint ends">
          <Switch bare>The sprint ends</Switch>
        </Setting>
      </Box>
    </Page>
  )
}

/** The panel of the ticket that is open, if one is. */
function Details({
  ticket,
  onChange,
  onFinish,
  onClose,
}: {
  ticket: Ticket | undefined
  onChange: (next: Partial<Ticket>) => void
  onFinish: () => void
  onClose: () => void
}) {
  return (
    <Drawer
      open={ticket !== undefined}
      onClose={onClose}
      title={ticket?.id}
      footer={
        ticket?.state !== 'done' && (
          <Button variant="primary" icon="check" onClick={onFinish}>
            Mark as done
          </Button>
        )
      }
    >
      {ticket && (
        <>
          <p className="px-4 pt-4 pb-3 font-medium">{ticket.title}</p>
          <Setting title="Status">
            <Select
              label="Status"
              hideLabel
              value={ticket.state}
              onChange={(state) => onChange({ state: state as State })}
              options={Object.entries(STATES).map(([value, state]) => ({ value, ...state }))}
            />
          </Setting>
          <Setting title="Points">
            <Stepper
              label="Points"
              min={1}
              max={13}
              value={ticket.points}
              onChange={(points) => onChange({ points })}
            />
          </Setting>
        </>
      )}
    </Drawer>
  )
}
