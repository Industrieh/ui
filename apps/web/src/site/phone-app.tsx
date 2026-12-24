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

const points = (tickets: Ticket[]) => tickets.reduce((sum, t) => sum + t.points, 0)

/** A small app that works, for the phone of the overview: a list, details, a change to undo. */
export function PhoneApp() {
  const [page, setPage] = useState('Tickets')
  const [tickets, setTickets] = useState(TICKETS)
  const [filter, setFilter] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [before, setBefore] = useState<Ticket[] | null>(null)

  const ticket = tickets.find((t) => t.id === open)
  const inState = (state: State) => tickets.filter((t) => t.state === state)

  const change = (next: Partial<Ticket>) =>
    setTickets(tickets.map((t) => (t.id === open ? { ...t, ...next } : t)))

  const finish = () => {
    setBefore(tickets)
    change({ state: 'done' })
    setOpen(null)
  }

  return (
    <>
      <AppBar
        name="atlas"
        homeHref="#"
        nav={(['Tickets', 'Settings'] as const).map((label) => ({
          label,
          href: '#',
          current: label === page,
          count: label === 'Tickets' ? tickets.length - inState('done').length : undefined,
          onSelect: () => {
            setPage(label)
            setOpen(null)
          },
        }))}
      >
        <Avatar name="Maya Chen" />
      </AppBar>

      {page === 'Tickets' ? (
        <Page title="Sprint 1" note={`${points(inState('done'))} points out of ${points(tickets)}`}>
          <Progress
            label=""
            className="w-full"
            total={points(tickets)}
            parts={[
              { value: points(inState('done')), tone: 'ok' },
              { value: points(inState('blocked')), tone: 'warn' },
            ]}
          />
          <Filters
            label="States"
            value={filter}
            onChange={setFilter}
            options={(['progress', 'blocked', 'done'] as const).map((state) => ({
              value: state,
              label: `${inState(state).length} ${STATES[state].label.toLowerCase()}`,
              tone: STATES[state].tone,
              icon: STATES[state].icon,
            }))}
          />
          <Box title="Tickets" flush>
            <List>
              {tickets
                .filter((t) => !filter || t.state === filter)
                .map((t) => (
                  <ListRow
                    key={t.id}
                    tone={STATES[t.state].tone}
                    icon={STATES[t.state].icon}
                    title={t.title}
                    aside={
                      <Button size="small" label={`Open ${t.title}`} onClick={() => setOpen(t.id)}>
                        Open
                      </Button>
                    }
                  />
                ))}
            </List>
          </Box>
        </Page>
      ) : (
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
      )}

      <Drawer
        open={ticket !== undefined}
        onClose={() => setOpen(null)}
        title={ticket?.id}
        footer={
          ticket?.state !== 'done' && (
            <Button variant="primary" icon="check" onClick={finish}>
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
                onChange={(state) => change({ state: state as State })}
                options={Object.entries(STATES).map(([value, state]) => ({ value, ...state }))}
              />
            </Setting>
            <Setting title="Points">
              <Stepper
                label="Points"
                min={1}
                max={13}
                value={ticket.points}
                onChange={(n) => change({ points: n })}
              />
            </Setting>
          </>
        )}
      </Drawer>

      {before && (
        <Toast
          duration={20000}
          onClose={() => setBefore(null)}
          action={{
            label: 'Undo',
            onSelect: () => {
              setTickets(before)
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
