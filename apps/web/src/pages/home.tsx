import * as ui from '@industrieh/ui-react'
import {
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
  Field,
  Figure,
  Filters,
  Horizon,
  Icon,
  type IconName,
  icons,
  Kbd,
  Menu,
  Notice,
  Progress,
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
  type Tone,
  Tooltip,
} from '@industrieh/ui-react'
import * as desktop from '@industrieh/ui-react/desktop'
import { Launch, WindowBar } from '@industrieh/ui-react/desktop'
import tokens from '@industrieh/ui-styles/tokens.json'
import { Fragment, type ReactNode, useState } from 'react'

import { ACCENT_CHOICES, type AccentChoice } from '../site/accents'
import { Code } from '../site/code'
import { Install } from '../site/install'
import { Phone } from '../site/phone'
import { href, phoneUrl } from '../site/route'
import { useSettings } from '../site/settings'

/** Components are the exports whose name starts with a capital: Button, ListRow, UiProvider. */
const countComponents = (module: object) =>
  Object.keys(module).filter((name) => /^[A-Z]/.test(name)).length

/** What there is, and a way to it. */
const NUMBERS: { label: string; value: number; icon: IconName; href: string }[] = [
  {
    label: 'Components',
    value: countComponents(ui) + countComponents(desktop),
    icon: 'overview',
    href: href({ page: 'components' }),
  },
  {
    label: 'Icons',
    value: Object.keys(icons).length,
    icon: 'shape-star',
    href: href({ page: 'foundations', section: 'icons' }),
  },
  {
    label: 'Colors',
    value: tokens.color.tokens.length,
    icon: 'circle',
    href: href({ page: 'foundations', section: 'color' }),
  },
]

const component = (id: string) => href({ page: 'components', id })

/** A title and a sentence above a part of the page. */
function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex max-w-[62ch] flex-col gap-2">
      <h2 className="text-2xl font-semibold text-balance">{title}</h2>
      {children && <p className="text-muted">{children}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ hero */

const SPRINT = [1, 0, 2, 2, 3, null, null, null, null, null]

/** A desktop app, built the way the guidelines say: window bar, compact bar, one panel. */
function DesktopWindow() {
  const [tab, setTab] = useState('shop')
  const [view, setView] = useState('Tree')
  return (
    <div
      role="figure"
      aria-label="A desktop app built with the components"
      className="overflow-hidden rounded-block border border-line bg-ground"
    >
      <WindowBar
        lights
        value={tab}
        onSelect={setTab}
        addLabel="Open a project"
        tabs={[
          { id: 'shop', label: 'shop' },
          { id: 'blog', label: 'blog' },
          { id: 'docs', label: 'docs' },
        ]}
      />
      <AppBar
        compact
        nav={[
          { label: 'Tree', icon: 'tree' },
          { label: 'Tickets', icon: 'ticket', count: 12 },
          { label: 'Releases', icon: 'tag' },
        ].map((n) => ({
          ...n,
          icon: n.icon as IconName,
          href: '#/',
          current: n.label === view,
          onSelect: () => setView(n.label),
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
            days={SPRINT.map((value, i) => ({ label: String(14 + i), value }))}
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

function Hero() {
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
          <Button variant="primary" href="#/start">
            Get started
          </Button>
          <Button href="#/components">Browse the components</Button>
        </div>
        <div className="flex flex-col gap-2">
          <Install />
          <p className="text-sm text-muted">In beta, for React 19 and Tailwind 4.</p>
        </div>
      </div>
      <DesktopWindow />
    </section>
  )
}

/* ---------------------------------------------------------------- studio */

/** A theme as a small page: background, a box, two lines of text and a button. */
function ThemeCard({
  theme,
  selected,
  onSelect,
}: {
  theme: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="ih-card flex flex-col gap-3"
    >
      <span
        data-theme={theme}
        aria-hidden
        className="flex flex-col gap-2 rounded-inner border border-line bg-ground p-2.5"
      >
        <span className="h-2 rounded-full bg-bar" />
        <span className="flex flex-col gap-1.5 rounded-[6px] border border-line bg-block p-2.5">
          <span className="h-1.5 w-3/5 rounded-full bg-ink" />
          <span className="h-1.5 w-4/5 rounded-full bg-muted" />
          <span className="mt-1.5 flex gap-1.5">
            <span className="h-4 w-12 rounded-[4px] bg-action" />
            <span className="h-4 w-8 rounded-[4px] border border-button-line bg-button" />
          </span>
        </span>
      </span>
      <span className="flex items-center gap-2 font-medium">
        <Icon name={theme === 'dark' ? 'moon' : 'sun'} />
        {theme === 'dark' ? 'Dark' : 'Light'}
      </span>
    </button>
  )
}

function AccentCard({
  choice,
  selected,
  onSelect,
}: {
  choice: AccentChoice
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="ih-card flex items-center gap-3"
    >
      <span className="flex gap-1" aria-hidden>
        {/* The values of the accent, from the JSON files: they are data, not a style. */}
        {(['dark', 'light'] as const).map((theme) => (
          <span
            key={theme}
            className="size-5 rounded-full border border-control"
            style={{ background: choice.colors[theme] }}
          />
        ))}
      </span>
      <span className="font-medium">{choice.label}</span>
    </button>
  )
}

/** A bar, always next to its number. */
function Points() {
  return (
    <div className="flex flex-col gap-2">
      <p>5 points done, 3 blocked, out of 25</p>
      <Progress
        label=""
        total={25}
        parts={[
          { value: 5, tone: 'ok' },
          { value: 3, tone: 'warn' },
        ]}
        className="w-full"
      />
    </div>
  )
}

/** What the choices change: the main button, what is chosen, words, numbers and dates. */
function StudioPreview() {
  return (
    <div className="overflow-hidden rounded-block border border-line bg-ground">
      <AppBar
        name="atlas"
        homeHref="#/"
        nav={[
          { label: 'Overview', icon: 'overview', href: '#/', current: true },
          { label: 'Releases', icon: 'tag', href: '#/', count: 3 },
        ]}
      >
        <Button variant="primary" icon="plus">
          New release
        </Button>
      </AppBar>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Box title="Downloads" level={3}>
            <Figure value={12480} label="this week" trend="Up 8% on last week" />
          </Box>
          <Box title="Release 2.4" level={3}>
            <div className="flex flex-col gap-4">
              <DateField label="Release date" defaultValue="2026-12-27" />
              <Points />
            </div>
          </Box>
        </div>
        <Tabs
          boxed
          label="Release"
          items={[
            {
              id: 'publish',
              label: 'Publishing',
              content: (
                <>
                  <Setting title="Publish release notes">
                    <Switch bare defaultChecked>
                      Publish release notes
                    </Switch>
                  </Setting>
                  <Setting title="Channel">
                    <Segmented
                      label="Channel"
                      options={[
                        { value: 'beta', label: 'Beta' },
                        { value: 'stable', label: 'Stable' },
                      ]}
                    />
                  </Setting>
                </>
              ),
            },
            {
              id: 'notes',
              label: 'Notes',
              content: <p className="p-4 text-muted">Dialog stays centered on Tailwind 4.</p>,
            },
          ]}
        />
      </div>
    </div>
  )
}

function Studio() {
  const { theme, accent, locale, setTheme, setAccent, setLocale } = useSettings()
  return (
    <section className="flex flex-col gap-8">
      <Heading title="Make it yours">
        Two themes, one accent per app, and the language of the reader. Pick here: the whole site
        follows, and so does this small app.
      </Heading>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold">Theme</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['dark', 'light'] as const).map((t) => (
                <ThemeCard key={t} theme={t} selected={theme === t} onSelect={() => setTheme(t)} />
              ))}
            </div>
            <p className="text-sm text-muted">
              Dark by default. Without a choice, an app follows the computer.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold">Accent</h3>
            <div className="grid grid-cols-2 gap-3">
              {ACCENT_CHOICES.map((c) => (
                <AccentCard
                  key={c.id}
                  choice={c}
                  selected={accent === c.id}
                  onSelect={() => setAccent(c.id)}
                />
              ))}
            </div>
            <p className="text-sm text-muted">
              One file to import. It changes the main button and what is chosen; green, amber and
              red never move.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold">Language</h3>
            <Segmented
              label="Language of the components"
              value={locale}
              onChange={setLocale}
              options={[
                { value: 'en-GB', label: 'English' },
                { value: 'fr-FR', label: 'French' },
              ]}
            />
            <p className="text-sm text-muted">
              The words written by the components, dates and numbers: 12,480 or 12 480.
            </p>
          </div>
        </div>
        <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <StudioPreview />
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- bento */

/** One component, live, with a way to its page. */
function Tile({
  title,
  id,
  span,
  screen,
  flush,
  children,
}: {
  title: string
  id: string
  span?: 2 | 3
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
      className={
        span === 3 ? 'md:col-span-2 lg:col-span-3' : span === 2 ? 'md:col-span-2' : undefined
      }
      aside={
        <Button
          size="small"
          variant="ghost"
          icon="arrow-right"
          href={component(id)}
          label={`Open ${title}`}
        />
      }
    >
      {children}
    </Box>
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

const START_CARDS = [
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
    noteTone: 'warn' as const,
  },
  { id: '35', code: 'shop#35', column: 'done', title: 'Cart badge', who: 'Noah Reed' },
]

function NoticeTile() {
  const [behind, setBehind] = useState(true)
  const [toast, setToast] = useState(false)
  return (
    <Tile title="Notice and Toast" id="notice" span={2}>
      <div className="flex flex-col gap-3">
        {behind ? (
          <Notice
            tone="warn"
            title="2 branches are behind."
            action={
              <Button
                onClick={() => {
                  setBehind(false)
                  setToast(true)
                }}
              >
                Rebase
              </Button>
            }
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
          action={{
            label: 'Undo',
            onSelect: () => {
              setBehind(true)
              setToast(false)
            },
          }}
        >
          2 branches rebased
        </Toast>
      )}
    </Tile>
  )
}

function BoardTile() {
  const [cards, setCards] = useState(START_CARDS)
  return (
    <Tile title="Board" id="board" span={3}>
      <Board
        label="Tickets"
        columns={[
          { id: 'todo', label: 'To do' },
          { id: 'progress', label: 'In progress', icon: 'clock' },
          { id: 'done', label: 'Done', tone: 'ok' },
        ]}
        cards={cards}
        onMove={(id, column) => setCards(cards.map((c) => (c.id === id ? { ...c, column } : c)))}
      />
    </Tile>
  )
}

function Bento() {
  return (
    <section className="flex flex-col gap-8">
      <Heading title="Every piece, live">
        Not pictures: the real components. Click, type, drag, use the keyboard. Each one opens on
        its page, with its code.
      </Heading>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Tile title="Buttons and menus" id="button" span={2}>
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

        <Tile title="Dial" id="dial">
          <div className="mx-auto max-w-[220px]">
            <Dial label="Range" unit="km" defaultValue={40} />
          </div>
        </Tile>

        <Tile title="Fields" id="field">
          <div className="flex flex-col gap-3">
            <Field label="Search" icon="search" shortcut="/" placeholder="Find a ticket" />
            <Combobox label="Branch" options={BRANCHES} placeholder="feat/…" />
            <DateField label="Sprint end" defaultValue="2026-12-27" />
          </div>
        </Tile>

        <Tile title="Visits" id="horizon-figure" span={2} screen>
          <Figure value={12480} label="visits this week" trend="Up 8% on last week" />
          <Horizon
            unit="visits"
            data={[1640, 1720, 1980, 1510, 2240, 1890, 1500].map((value, i) => ({
              label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]!,
              value,
            }))}
          />
        </Tile>

        <Tile title="Settings" id="checkbox-switch">
          <div className="flex flex-col gap-4">
            <Switch defaultChecked>Fetch every 5 minutes</Switch>
            <Checkbox label="The whole sprint" partial />
            <Slider label="Volume" defaultValue={40} unit="%" />
          </div>
        </Tile>

        <NoticeTile />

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

        <Tile title="Stats and Progress" id="stats-progress" span={2} flush>
          <Stats
            label="Tickets"
            items={[
              { label: 'To do', value: 5 },
              { label: 'Blocked', value: 1, tone: 'warn' },
              { label: 'Done', value: 2, tone: 'ok' },
            ]}
          />
          <div className="p-4">
            <Points />
          </div>
        </Tile>

        <BoardTile />
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- language */

const KINDS: { icon: IconName; kind: string; name: string; tone: Tone; state: string }[] = [
  { icon: 'shape-target', kind: 'Main', name: 'main', tone: 'ok', state: 'Up to date' },
  { icon: 'shape-triangle', kind: 'Release', name: 'release/2.4', tone: 'warn', state: 'Behind' },
  { icon: 'shape-star', kind: 'Feature', name: 'feat/checkout', tone: 'ok', state: 'Ready' },
  { icon: 'shape-diamond', kind: 'Bug', name: 'fix/cart-total', tone: 'danger', state: 'Conflict' },
]

const MEANINGS: [Tone, string, string][] = [
  ['ok', 'Green', 'Done, online, improving.'],
  ['warn', 'Amber', 'It works, but needs a look.'],
  ['danger', 'Red', 'Broken, or about to be deleted.'],
]

function Language() {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-6">
        <Heading title="The shape says what it is. The color says how it is.">
          Each kind of object keeps one shape everywhere: tree, board, buttons. Color stays free for
          the state, and always comes with a word. Two things read at a glance, without a legend.
        </Heading>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2">
          {MEANINGS.map(([tone, color, meaning]) => (
            <Fragment key={tone}>
              <dt>
                <Status tone={tone}>{color}</Status>
              </dt>
              <dd className="text-muted">{meaning}</dd>
            </Fragment>
          ))}
        </dl>
      </div>
      <Box title="Branches" level={3} count={KINDS.length} flush>
        <ul role="list" className="divide-y divide-line">
          {KINDS.map((k) => (
            <li
              key={k.name}
              className="grid grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3"
            >
              <Icon name={k.icon} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{k.name}</span>
                <span className="text-sm text-muted">{k.kind}</span>
              </span>
              <Status tone={k.tone}>{k.state}</Status>
            </li>
          ))}
        </ul>
      </Box>
    </section>
  )
}

/* --------------------------------------------------------------- desktop */

const RECENT = ['shop', 'blog', 'docs']

const DESKTOP = `import {
  Launch,
  WindowBar,
} from '@industrieh/ui-react/desktop'`

function Desktop() {
  const [point, setPoint] = useState(0)
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      {/* Taller than in an app, so that the whole orbit shows. */}
      <div className="flex flex-col [&>.ih-launch]:min-h-[440px]">
        <Launch
          title="atlas"
          text="Keep your branches tidy."
          points={RECENT}
          selected={point}
          onSelect={setPoint}
        >
          <Button variant="primary" icon="folder">
            Open a project
          </Button>
          {/* The moon goes to the project under the pointer, or the one that has the focus. */}
          {RECENT.map((name, i) => (
            <Button
              key={name}
              variant="ghost"
              onFocus={() => setPoint(i)}
              onPointerEnter={() => setPoint(i)}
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
        <Code title="app.tsx" code={DESKTOP} />
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- phone */

function OnPhone() {
  const { setScreen } = useSettings()
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col items-start gap-6">
        <Heading title="The same components, on a phone">
          Controls grow to 44px for the thumb, rows fold, details take the whole screen. This small
          app works: open a ticket, mark it as done, undo it.
        </Heading>
        {/* On a phone, the app takes the screen instead of a drawing of a phone. */}
        <div className="md:hidden">
          <Button icon="external" href={phoneUrl('app')}>
            Open the app
          </Button>
        </div>
        <div className="hidden md:block">
          <Button href={component('button')} onClick={() => setScreen('phone')}>
            See the components on a phone
          </Button>
        </div>
      </div>
      <div className="hidden md:block">
        <Phone screen="app" label="A small app, on a phone" />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------- end */

function End() {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-12">
      <Heading title="Start in four steps">
        Install the packages, import the styles, mark the page, build a screen.
      </Heading>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" href="#/start">
          Get started
        </Button>
        <Button href="#/foundations">See the foundations</Button>
      </div>
    </section>
  )
}

export function Home() {
  return (
    <div className="flex flex-col gap-20 pt-4 pb-8">
      <Hero />
      <Stats label="The design system in numbers" items={NUMBERS} />
      <Studio />
      <Bento />
      <Language />
      <Desktop />
      <OnPhone />
      <End />
    </div>
  )
}
