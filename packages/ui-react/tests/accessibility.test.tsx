import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Launch, WindowBar } from '../src/desktop'
import {
  ActionBar,
  AppBar,
  Board,
  Box,
  Button,
  Checkbox,
  Combobox,
  DateField,
  Dial,
  Dialog,
  Drawer,
  Field,
  Horizon,
  Icon,
  List,
  ListRow,
  Logo,
  Menu,
  Notice,
  Page,
  Progress,
  RadioGroup,
  SaveBar,
  ScreenBar,
  Section,
  Select,
  SideNav,
  Slider,
  StepNav,
  Stepper,
  Switch,
  Tabs,
  Toast,
  Tooltip,
  Tree,
} from '../src/index'
import { show } from './show'

/** What screen readers are told outside of the page, politely or right away. */
const said = (politeness: 'polite' | 'assertive' = 'polite') =>
  document.querySelector(`body > .ih-hidden[aria-live=${politeness}]`)?.textContent ?? ''

const timesSaid = (words: string) => said().split(words).length - 1

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const drawer = () => screen.queryByRole('complementary', { name: 'Ticket 44' })
/** The name of the current tab. */
const tab = () => screen.getByRole('tab', { selected: true }).textContent
/** The time of the fake clock goes by. */
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

/** Four items, for a row that has room for one and a half. */
const NAMES = ['One', 'Two', 'Three', 'Four']
const pages = (current: string) => (
  <AppBar nav={NAMES.map((label) => ({ label, href: `/${label}`, current: label === current }))} />
)
const projects = (current: string | null) => (
  <WindowBar
    tabs={NAMES.map((label) => ({ id: label, label }))}
    value={current}
    addLabel="Open a project"
  />
)
const parts = (current: string) => (
  <Tabs
    label="Parts"
    value={current}
    items={NAMES.map((label) => ({ id: label, label, content: label }))}
  />
)
const inSight = (item: Element | null | undefined) => {
  const at = item?.getBoundingClientRect()
  return at !== undefined && at.left >= 0 && at.right <= 100
}

function MovingCard() {
  const [column, move] = React.useState('todo')
  return (
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'To do' },
        { id: 'done', label: 'Done' },
      ]}
      cards={[{ id: '1', column, title: 'Pay' }]}
      onMove={(_, to) => move(to)}
    />
  )
}

const question = (open: boolean, onClose = () => {}) => (
  <Dialog open={open} onClose={onClose} title="Leave?" actions={<Button>Stay</Button>} />
)
/** A Dialog, and the question that opens above it although it is written before. */
const editing = (leaving: boolean) => (
  <>
    {question(leaving)}
    <Dialog open title="Edit shop" onClose={() => {}} actions={<Button>Save</Button>} />
    {leaving && <Toast onClose={() => {}}>Draft saved</Toast>}
  </>
)
/** The same question, and another Dialog, each one open or not. */
const twoDialogs = (leaving: boolean, sharing: boolean, words?: string) => (
  <>
    {question(leaving)}
    <Dialog open={sharing} title="Share" onClose={() => {}} actions={<Button>Copy</Button>} />
    {words && <Toast onClose={() => {}}>{words}</Toast>}
  </>
)
const changes = (words: string) => (
  <SaveBar onDiscard={() => {}} onSave={() => {}}>
    {words}
  </SaveBar>
)
const details = (open: boolean, onClose: () => void) => (
  <Drawer open={open} onClose={onClose} title="Ticket 44">
    <Select label="Status" options={['To do', 'Done']} />
  </Drawer>
)

/** Two fields of a page, and what opens above it. */
const twoFields = (above: React.ReactNode) => (
  <>
    <Field label="Before" />
    <Field label="After" />
    {above}
  </>
)

function WithDrawer() {
  const [open, set] = React.useState(false)
  return (
    <>
      <Button onClick={() => set(true)}>Open</Button>
      {details(open, () => set(false))}
    </>
  )
}

function WithToast() {
  const [shown, set] = React.useState(false)
  return (
    <>
      <Button onClick={() => set(true)}>Move</Button>
      {shown && <Toast onClose={() => set(false)}>Moved</Toast>}
    </>
  )
}

/** The two bars of a screen, with their way back. */
const bars = (backLabel?: string) => (
  <>
    <ScreenBar title="Move" onBack={() => {}} backLabel={backLabel} onClose={() => {}} />
    <ActionBar onBack={() => {}} backLabel={backLabel} action="" />
  </>
)
const picked = (words?: string) => <ActionBar action={<Button>Archive</Button>}>{words}</ActionBar>
/** The names of all the buttons. */
const buttonNames = () =>
  screen.getAllByRole('button').map((each) => each.getAttribute('aria-label') ?? each.textContent)

describe('titles', () => {
  test('follow each other without a gap: page, box, section', () => {
    show(
      <Page title="Shop">
        <Box title="Services">
          <Section title="Last week">Nothing</Section>
        </Box>
      </Page>,
    )
    expect(screen.getByRole('heading', { name: 'Shop', level: 1 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Services', level: 2 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Last week', level: 3 })).toBeTruthy()
  })

  test('a Box under a title of the app takes the level it is given, and hands it down', () => {
    show(
      <Box title="Services" level={3}>
        <Section title="Last week">Nothing</Section>
      </Box>,
    )
    expect(screen.getByRole('heading', { name: 'Services', level: 3 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Last week', level: 4 })).toBeTruthy()
  })

  test('a Page shown inside another leaves it the only main and the only first title', () => {
    show(
      <Page title="Docs">
        <Page title="Demo">
          <Box title="Inside">Nothing</Box>
        </Page>
      </Page>,
    )
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['Docs'])
    expect(screen.getByRole('heading', { name: 'Inside', level: 3 })).toBeTruthy()
  })

  test('a ScreenBar has the title of its screen, whole, and leaves it to a Page around it', () => {
    const title = 'Move the shop to a machine that is closer to its readers'
    const { rerender } = show(<ScreenBar title={title} />)
    expect(screen.getByRole('heading', { name: title, level: 1 })).toBeTruthy()
    rerender(
      <Page title="Docs">
        <ScreenBar title={title} />
      </Page>,
    )
    expect(screen.getByRole('heading', { name: title, level: 2 })).toBeTruthy()
  })
})

describe('names', () => {
  test('a hidden label still names its field, and takes no room', () => {
    show(
      <>
        <Field label="Search" hideLabel />
        <Checkbox label="Select the row" hideLabel />
        <Combobox label="Branch" hideLabel options={['main']} />
        <DateField label="End" hideLabel />
        <Select label="Status" hideLabel options={['To do']} />
        <Switch bare>Emails</Switch>
      </>,
    )
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { name: 'Select the row' })).toBeTruthy()
    expect(screen.getByRole('combobox', { name: 'Branch' })).toBeTruthy()
    expect(screen.getByRole('group', { name: /End/ })).toBeTruthy()
    expect(button(/Status/)).toBeTruthy()
    expect(screen.getByRole('switch', { name: 'Emails' })).toBeTruthy()
    expect(document.querySelectorAll('.ih-field__label')).toHaveLength(0)
  })

  test('a drawing says something, or is hidden from who cannot see it', () => {
    show(
      <>
        <Icon name="search" />
        <Icon name="search" label="Search" />
        <Logo />
        <Logo name="orbit" />
      </>,
    )
    const names = screen.getAllByRole('img').map((drawing) => drawing.getAttribute('aria-label'))
    expect(names).toEqual(['Search', 'industrieh'])
    expect(document.querySelectorAll('svg[aria-hidden=true]')).toHaveLength(2)
  })

  test('a color and an icon are also a word', () => {
    show(
      <>
        <Notice tone="danger" title="The payment failed." />
        <List>
          <ListRow tone="warn" title="Shop" />
          <ListRow tone="ok" iconLabel="Online" title="Blog" />
          <ListRow tone="ok" iconLabel="" title="Docs, online" />
        </List>
        <WindowBar
          value={null}
          addLabel="Open"
          tabs={[
            { id: 'shop', label: 'shop', state: 'busy' },
            { id: 'blog', label: 'blog', state: 'error' },
            { id: 'docs', label: 'docs' },
          ]}
        />
      </>,
    )
    expect(within(screen.getByRole('alert')).getByRole('img', { name: 'Failed' })).toBeTruthy()
    const [shop, blog, docs] = screen.getAllByRole('listitem')
    expect(within(shop!).getByRole('img', { name: 'To check' })).toBeTruthy()
    expect(within(blog!).getByRole('img', { name: 'Online' })).toBeTruthy()
    expect(within(docs!).queryByRole('img')).toBeNull()
    expect(within(button(/shop/)).getByRole('img', { name: 'Running' })).toBeTruthy()
    expect(within(button(/blog/)).getByRole('img', { name: 'Failed' })).toBeTruthy()
    expect(within(button('docs')).queryByRole('img')).toBeNull()
  })

  test('Tree: an object says what it is attached to', () => {
    show(
      <Tree
        label="Branches"
        columns={['Main', 'Feature']}
        nodes={[
          { id: 'main', parent: null, column: 0, title: 'main' },
          { id: 'pay', parent: 'main', column: 1, prefix: 'feat/', title: 'pay' },
        ]}
      />,
    )
    expect(button('main')).toBeTruthy()
    expect(button('feat/pay, attached to main')).toBeTruthy()
  })

  test('Horizon: a value says its day, its number and what is counted', () => {
    const data = [
      { label: 'Mon', name: 'Monday', value: 1640 },
      { label: 'Tue', value: 0 },
    ]
    show(<Horizon unit="visits" data={data} />)
    const names = screen.getAllByRole('button').map((value) => value.getAttribute('aria-label'))
    // Twice: on a wide screen, and on a narrow one.
    const each = ['Mon, Monday, 1,640 visits', 'Tue, 0 visits']
    expect(names).toEqual([...each, ...each])
  })

  test('SideNav: pages with an address are links, in lists named by their title', () => {
    const onSelect = vi.fn()
    show(
      <SideNav
        label="Settings"
        value="team"
        onSelect={onSelect}
        groups={[
          {
            title: 'Project',
            items: [
              { id: 'team', label: 'Team', href: '#team' },
              { id: 'keys', label: 'Keys' },
            ],
          },
        ]}
      />,
    )
    const list = screen.getByRole('list', { name: 'Project' })
    const link = within(list).getByRole('link', { name: 'Team' })
    expect(link.getAttribute('aria-current')).toBe('page')
    fireEvent.click(within(list).getByRole('button', { name: 'Keys' }))
    expect(onSelect).toHaveBeenCalledWith('keys')
  })

  test('ListRow: with onSelect, a button named by its title, and what is on the right on its own', () => {
    const [onOpen, onAdd] = [vi.fn(), vi.fn()]
    const row = (selected: boolean) => (
      <List>
        <ListRow
          tone="ok"
          title="atlas-1"
          detail="Paris"
          selected={selected}
          onSelect={onOpen}
          aside={<Stepper label="Copies" defaultValue={1} onChange={onAdd} />}
        />
      </List>
    )
    const { rerender } = show(row(false))
    expect(button('atlas-1').closest('[aria-current]')).toBeNull()
    rerender(row(true))
    expect(button('atlas-1').getAttribute('aria-current')).toBe('true')
    // Once: the row around it says nothing.
    expect(document.querySelectorAll('[aria-current]')).toHaveLength(1)
    fireEvent.click(button('More, Copies'))
    expect(onAdd).toHaveBeenCalledWith(2)
    expect(onOpen).not.toHaveBeenCalled()
    fireEvent.click(button('atlas-1'))
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  test('ListRow: the current one says so, on its link or on the row when nothing opens it', () => {
    show(
      <List>
        <ListRow title="atlas-1" href="/atlas-1" selected />
        <ListRow title="atlas-2" selected />
        <ListRow title="atlas-3" />
      </List>,
    )
    const current = [...document.querySelectorAll('[aria-current=true]')]
    expect(current.map((element) => element.localName)).toEqual(['a', 'li'])
  })

  test('RadioGroup: a choice says its name, then the rest of its row', () => {
    show(
      <RadioGroup
        label="Machine"
        options={[
          { value: 'small', label: 'Small', detail: 'For a blog', aside: '2 cores' },
          { value: 'huge', label: 'Huge', aside: '32 cores', disabled: 'Not in Paris yet' },
          { value: 'bare', label: 'Bare' },
        ]}
      />,
    )
    const group = within(screen.getByRole('radiogroup', { name: 'Machine' }))
    const radio = (name: string) => group.getByRole<HTMLInputElement>('radio', { name })
    const described = (name: string) =>
      (radio(name).getAttribute('aria-describedby') ?? '')
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent)
    expect(described('Small')).toEqual(['For a blog', '2 cores'])
    expect(described('Huge')).toEqual(['Not in Paris yet', '32 cores'])
    expect(radio('Bare').hasAttribute('aria-describedby')).toBe(false)
    expect([radio('Small').disabled, radio('Huge').disabled]).toEqual([false, true])
  })

  test('StepNav: says which steps are done, and which one is the current one', () => {
    show(
      <StepNav
        label="Create a project"
        items={[
          { label: 'Name', done: true, href: '#name' },
          { label: 'Machine', current: true, onSelect: () => {} },
          { label: 'Region' },
        ]}
      />,
    )
    const steps = within(screen.getByRole('navigation', { name: 'Create a project' }))
    expect(steps.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      'Name, done',
      'Machine',
      'Region',
    ])
    expect(steps.getByRole('link').textContent).toBe('Name, done')
    expect(steps.getByRole('button').getAttribute('aria-current')).toBe('step')
    expect(document.querySelectorAll('[aria-current]')).toHaveLength(1)
  })

  test('ScreenBar and ActionBar: their buttons have a name, in the language of the app', () => {
    const { unmount } = show(bars('To the sites'))
    expect(buttonNames()).toEqual(['To the sites', 'Close', 'To the sites'])
    unmount()
    show(bars(), 'fr-FR')
    expect(buttonNames()).toEqual(['Retour', 'Fermer', 'Retour'])
    expect(screen.getByRole('region', { name: 'Actions' })).toBeTruthy()
  })

  test('Progress: next to its number, the bar says nothing', () => {
    show(<Progress label="" total={10} parts={[{ value: 4, tone: 'ok' }]} className="wide" />)
    expect(screen.queryByRole('img')).toBeNull()
    expect(document.querySelector('.ih-progress.wide')?.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('keyboard', () => {
  test('AppBar: the first Tab goes past the bar, to the title of the page', async () => {
    const user = userEvent.setup()
    show(
      <>
        <AppBar name="shop" nav={[{ label: 'Services', href: '#' }]} />
        <Page title="Services">Nothing</Page>
      </>,
    )
    await user.tab()
    expect(document.activeElement).toBe(button('Skip to the content'))
    await user.keyboard('{Enter}')
    const title = screen.getByRole('heading', { name: 'Services' })
    expect(document.activeElement).toBe(title)
    // It is not one more stop for the keyboard.
    expect(title.tabIndex).toBe(-1)
  })

  test('AppBar: it goes to the content, never to a title above the bar', async () => {
    const user = userEvent.setup()
    show(
      <>
        <h1>Shop</h1>
        <AppBar name="shop" />
        <main>Nothing</main>
      </>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('main'))
  })

  test('WindowBar: it goes to the title of a Launch too, with no Page around it', async () => {
    const user = userEvent.setup()
    show(
      <>
        <WindowBar tabs={[]} value={null} addLabel="Open a project" />
        <Launch title="Orbit" />
      </>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Orbit' }))
  })

  test('Tabs: arrows go around, Home and End go to the ends, Tab reaches the content', async () => {
    const user = userEvent.setup()
    show(
      <Tabs
        label="Service"
        items={['Logs', 'Alerts', 'Team'].map((name) => ({
          id: name,
          label: name,
          content: `${name} here`,
        }))}
      />,
    )
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    expect(tab()).toBe('Team')
    await user.keyboard('{ArrowRight}')
    expect(tab()).toBe('Logs')
    await user.keyboard('{End}')
    expect(tab()).toBe('Team')
    await user.keyboard('{Home}')
    expect(tab()).toBe('Logs')
    await user.keyboard('{ArrowRight}')
    expect(tab()).toBe('Alerts')
    await user.keyboard('{ArrowLeft}')
    expect(tab()).toBe('Logs')
    expect(document.activeElement).toBe(screen.getByRole('tab', { selected: true }))
    // One stop for the tabs, then the content, which holds nothing to reach.
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'Logs' }))
  })

  test('Tabs: Tab stops on the content only when it holds nothing to reach', () => {
    show(
      <Tabs
        label="Service"
        items={[
          { id: 'logs', label: 'Logs', content: 'No error' },
          { id: 'team', label: 'Team', content: <Field label="Name" /> },
          { id: 'notes', label: 'Notes', content: <textarea aria-label="Notes" disabled /> },
        ]}
      />,
    )
    const content = screen.getByRole('tabpanel')
    const stops = ['Logs', 'Team', 'Notes', 'Logs'].map((name) => {
      fireEvent.click(screen.getByRole('tab', { name }))
      return content.tabIndex === 0
    })
    expect(stops).toEqual([true, false, true, true])
  })

  test('Board: the menu of a card moves it, says it, and the focus follows', async () => {
    const user = userEvent.setup()
    show(<MovingCard />)
    await user.click(button('Move Pay'))
    const here = await screen.findByRole('menuitem', { name: 'To do' })
    expect(here.getAttribute('aria-disabled')).toBe('true')
    // Its name ends with the arrow key that does the same.
    await user.click(await screen.findByRole('menuitem', { name: /^Done/ }))
    expect(within(screen.getByRole('group', { name: 'Done' })).getByText('Pay')).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(button('Pay')))
    await waitFor(() => expect(said()).toContain('Moved to Done'))
  })

  test('Board: without onMove, a card has no menu', () => {
    show(
      <Board
        label="Tickets"
        columns={[{ id: 'todo', label: 'To do' }]}
        cards={[{ id: '1', column: 'todo', title: 'Pay' }]}
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  test('RadioGroup: Tab goes to the current choice, and the arrows go past the one that is off', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    show(
      <RadioGroup
        label="Machine"
        defaultValue="Large"
        onChange={onChange}
        options={[
          { value: 'Small', label: 'Small' },
          { value: 'Large', label: 'Large' },
          { value: 'Huge', label: 'Huge', disabled: 'Not in Paris yet' },
        ]}
      />,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Large' }))
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Small' }))
    await user.keyboard('{ArrowUp}')
    expect(onChange.mock.calls).toEqual([['Small'], ['Large']])
    await user.tab()
    expect(document.activeElement).toBe(document.body)
  })

  test('Stepper: every button says what it changes', () => {
    const zoom = <Stepper label="Zoom" defaultValue={100} reset={100} />
    const { rerender } = show(zoom)
    const names = screen.getAllByRole('button').map((each) => each.getAttribute('aria-label'))
    expect(names).toEqual(['Less, Zoom', 'More, Zoom', 'Back to the start, Zoom'])
    // Only an icon: the mouse shows what the last one does.
    expect(button('Back to the start, Zoom').title).toBe('Back to the start')
    rerender(React.cloneElement(zoom, { resetLabel: 'Real size' }))
    expect(button('Real size, Zoom').title).toBe('Real size')
  })

  test.each([
    ['Stepper', Stepper],
    ['Dial', Dial],
  ])('%s: at each end, the button that goes further is off', (_, Setting) => {
    const { rerender } = show(null)
    const off = [1, 2, 3].map((value) => {
      rerender(<Setting label="Range" min={1} max={3} value={value} />)
      const buttons = screen.getAllByRole('button')
      return buttons.map((each) => each.getAttribute('aria-disabled') === 'true')
    })
    expect(off).toEqual([
      [true, false],
      [false, false],
      [false, true],
    ])
  })

  test('Stepper: at its end, a button stops responding and keeps the focus', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    show(<Stepper label="Copies" defaultValue={2} max={3} onChange={onChange} />)
    const more = button('More, Copies')
    await user.click(more)
    await user.click(more)
    expect(onChange.mock.calls).toEqual([[3]])
    expect(more.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(more)
  })

  test('Button: busy, it stops responding and keeps the focus', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    show(
      <Button busy icon="refresh" onClick={onClick}>
        Sending
      </Button>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(button('Sending'))
    expect(onClick).not.toHaveBeenCalled()
  })

  test.each([true, 'true'] as const)('Button: off with aria-disabled={%j}, too', (off) => {
    const onClick = vi.fn()
    show(
      <Button aria-disabled={off} onClick={onClick}>
        Send
      </Button>,
    )
    fireEvent.click(button('Send'))
    expect(button('Send').getAttribute('aria-disabled')).toBe('true')
    expect(onClick).not.toHaveBeenCalled()
  })

  test('Button: busy, it does not send its form a second time', () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    const form = (busy: boolean) => (
      <form onSubmit={onSubmit}>
        <Button type="submit" busy={busy}>
          Send
        </Button>
      </form>
    )
    const { rerender } = show(form(false))
    fireEvent.click(button('Send'))
    rerender(form(true))
    fireEvent.click(button('Send'))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  test('Dialog: opens on the action that keeps everything, and Escape asks the app', async () => {
    const onClose = vi.fn()
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    show(
      <Dialog
        open
        onClose={onClose}
        title="Delete shop?"
        actions={
          <>
            <Button>Cancel</Button>
            <Button variant="danger-solid">Delete</Button>
          </>
        }
      >
        Its tickets go with it.
      </Dialog>,
    )
    const dialog = screen.getByRole('alertdialog', { name: 'Delete shop?' })
    expect(document.activeElement).toBe(button('Cancel'))
    // In a window with little height, it can be out of sight.
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: false })
    focus.mockRestore()
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toBe(
      'Its tickets go with it.',
    )
    const escape = new Event('cancel', { cancelable: true })
    act(() => void dialog.dispatchEvent(escape))
    expect(onClose).toHaveBeenCalledOnce()
    expect(escape.defaultPrevented).toBe(true)
  })

  test('Dialog: once the app closed it, it no longer blocks the page', () => {
    const { rerender } = show(question(true))
    const dialog = screen.getByRole<HTMLDialogElement>('alertdialog')
    expect(dialog.open).toBe(true)
    rerender(question(false))
    expect(dialog.open).toBe(false)
  })

  test('Dialog: a message goes to the last one that opened, even written before the other', async () => {
    const { rerender } = show(editing(false))
    rerender(editing(true))
    const above = screen.getByRole('alertdialog', { name: 'Leave?' })
    await waitFor(() => expect(above.textContent).toContain('Draft saved'))
  })

  test('Dialog: one that opens again is the last one to have opened', async () => {
    const { rerender } = show(twoDialogs(true, false))
    rerender(twoDialogs(true, true))
    rerender(twoDialogs(false, true))
    rerender(twoDialogs(true, true, 'Draft saved'))
    const above = screen.getByRole('alertdialog', { name: 'Leave?' })
    await waitFor(() => expect(above.textContent).toContain('Draft saved'))
  })

  test('Dialog: a message goes into the one that the app made by itself, too', async () => {
    const dialog = React.createRef<HTMLDialogElement>()
    const { rerender } = show(<dialog ref={dialog} />)
    dialog.current!.showModal()
    rerender(
      <>
        <dialog ref={dialog} />
        <Toast onClose={() => {}}>Draft saved</Toast>
      </>,
    )
    await waitFor(() => expect(dialog.current!.textContent).toContain('Draft saved'))
  })

  test('a banner of the app that is a <dialog> in the page blocks nothing', async () => {
    const onClose = vi.fn()
    show(
      <>
        <dialog open aria-label="Cookies" />
        {details(true, onClose)}
        <Toast onClose={() => {}}>Draft saved</Toast>
      </>,
    )
    await waitFor(() => expect(said()).toContain('Draft saved'))
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('Dialog: a choice of files that is given up does not close it', () => {
    const onClose = vi.fn()
    show(
      <Dialog open onClose={onClose} title="Send a file?" actions={<Button>Cancel</Button>}>
        <input type="file" aria-label="File" />
      </Dialog>,
    )
    fireEvent(screen.getByLabelText('File'), new Event('cancel', { bubbles: true }))
    expect(onClose).not.toHaveBeenCalled()
  })

  test('Dialog: what opens from it is in it, since everything else is blocked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    show(
      <Dialog
        open
        onClose={onClose}
        title="Move shop?"
        actions={
          <Tooltip text="Nothing is lost">
            <Button>Keep it</Button>
          </Tooltip>
        }
      >
        <Select label="Server" options={['Paris', 'Lyon']} />
      </Dialog>,
    )
    const dialog = screen.getByRole('alertdialog')
    expect(dialog.contains(await screen.findByRole('tooltip'))).toBe(true)
    await user.click(button(/Server/))
    expect(dialog.contains(screen.getByRole('listbox'))).toBe(true)
    // One Escape closes one thing, the one on top.
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
  })

  test('Dialog: the app is told when the browser closes it by itself, at a second Escape', async () => {
    const onClose = vi.fn()
    show(question(true, onClose))
    screen.getByRole<HTMLDialogElement>('alertdialog').close()
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  test('Drawer: takes the focus, closes with Escape from the page, and gives it back', async () => {
    const user = userEvent.setup()
    show(<WithDrawer />)
    await user.click(button('Open'))
    expect(document.activeElement).toBe(drawer())
    expect(drawer()!.tabIndex).toBe(-1)
    await user.click(button('Close'))
    expect(drawer()).toBeNull()
    expect(document.activeElement).toBe(button('Open'))
    // The page behind still works, and the focus may have gone back to it.
    await user.click(button('Open'))
    act(() => button('Open').focus())
    await user.keyboard('{Escape}')
    expect(drawer()).toBeNull()
    expect(document.activeElement).toBe(button('Open'))
  })

  test('Drawer: a choice made in a list opened from it is not where the focus goes back', async () => {
    const user = userEvent.setup()
    show(<WithDrawer />)
    await user.click(button('Open'))
    await user.click(button(/Status/))
    await user.click(await screen.findByRole('option', { name: 'Done' }))
    await waitFor(() => expect(document.activeElement).toBe(button(/Status/)))
    await user.keyboard('{Escape}')
    expect(drawer()).toBeNull()
    expect(document.activeElement).toBe(button('Open'))
  })

  test.each([
    { name: 'Toast', opened: <Toast onClose={() => {}}>Moved</Toast> },
    { name: 'Drawer', opened: details(true, () => {}) },
  ])('$name: closed while the reader is elsewhere, it leaves them there', ({ opened }) => {
    const { rerender } = show(twoFields(null))
    act(() => screen.getByRole('textbox', { name: 'Before' }).focus())
    rerender(twoFields(opened))
    act(() => button('Close').focus())
    const after = screen.getByRole('textbox', { name: 'After' })
    act(() => after.focus())
    rerender(twoFields(null))
    expect(document.activeElement).toBe(after)
  })

  test('Drawer: once it is closed, Escape is no longer its own', () => {
    const onClose = vi.fn()
    const { rerender } = show(details(true, onClose))
    rerender(details(false, onClose))
    // Nothing takes the key: it is left to the app.
    expect(fireEvent.keyDown(document.body, { key: 'Escape' })).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
  })
})

describe('a row longer than the screen', () => {
  // A row 100px wide, its items 60px wide side by side: jsdom places nothing.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const row = this.closest('nav,[role=tablist],.ih-board')
      if (!row || row === this) return new DOMRect(0, 0, 100, 40)
      const items = [...row.querySelectorAll(':scope>*,[role=group]')]
      const at = items.findLastIndex((item) => item.contains(this))
      return new DOMRect(at * 60 - row.scrollLeft, 0, 60, 40)
    })
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('AppBar: the current page is in sight, on arrival and after', () => {
    const { rerender } = show(pages('Four'))
    expect(inSight(screen.getByRole('link', { name: 'Four' }))).toBe(true)
    rerender(pages('Two'))
    expect(inSight(screen.getByRole('link', { name: 'Two' }))).toBe(true)
  })

  test('WindowBar: so is the current project, or the button that opens one', () => {
    const { rerender } = show(projects(null))
    expect(inSight(button('Open a project').parentElement)).toBe(true)
    rerender(projects('One'))
    expect(inSight(button('One').parentElement)).toBe(true)
  })

  test('Tabs: so is the tab the app chose', () => {
    const { rerender } = show(parts('One'))
    rerender(parts('Four'))
    expect(inSight(screen.getByRole('tab', { name: 'Four' }))).toBe(true)
  })

  test('what the keyboard reaches is in sight, whole', () => {
    show(pages('One'))
    const last = screen.getByRole('link', { name: 'Four' })
    expect(inSight(last)).toBe(false)
    act(() => last.focus())
    expect(inSight(last)).toBe(true)
  })

  test('Board: so is a card that moves to the next column', () => {
    show(<MovingCard />)
    act(() => button('Pay').focus())
    fireEvent.keyDown(button('Pay'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(button('Pay'))
    expect(inSight(button('Pay'))).toBe(true)
  })
})

describe('what changes is said', () => {
  test('Field: an error is read when it appears, and tied to the field', async () => {
    const { rerender } = show(<Field label="Email" hint="The one of the team" />)
    const field = screen.getByRole('textbox', { name: 'Email' })
    const note = () => document.getElementById(field.getAttribute('aria-describedby')!)?.textContent
    expect(note()).toBe('The one of the team')
    expect(field.hasAttribute('aria-invalid')).toBe(false)
    rerender(<Field label="Email" error="Add an extension, like .com" />)
    expect(note()).toBe('Add an extension, like .com')
    expect(field.getAttribute('aria-invalid')).toBe('true')
    await waitFor(() => expect(said()).toContain('Email: Add an extension, like .com'))
  })

  test('Field: an error that is there from the start is read with the field, and not before', () => {
    vi.useFakeTimers()
    show(<Field label="Phone" error="Add the code of the country" />)
    wait(200)
    expect(said()).not.toContain('Add the code of the country')
    vi.useRealTimers()
  })

  test('Combobox and DateField: so are they', async () => {
    const error = 'Choose one of the list.'
    show(
      <>
        <Combobox label="Branch" options={['main']} error={error} />
        <DateField label="End" error={error} />
      </>,
    )
    for (const field of [screen.getByRole('combobox'), ...screen.getAllByRole('spinbutton')]) {
      const notes = field.getAttribute('aria-describedby')!.split(' ')
      expect(notes.map((id) => document.getElementById(id)?.textContent)).toContain(error)
      expect(field.getAttribute('aria-invalid')).toBe('true')
    }
  })

  test('Slider: says its own value, once', () => {
    show(<Slider label="Volume" defaultValue={40} unit="%" />)
    expect(screen.getByRole('slider', { name: 'Volume' }).getAttribute('aria-valuetext')).toBe(
      '40%',
    )
    expect(screen.getByRole('status').getAttribute('aria-live')).toBe('off')
  })

  test('SaveBar: is read when it appears, far from what was changed', async () => {
    show(changes('2 unsaved changes'))
    await waitFor(() => expect(said()).toContain('2 unsaved changes'))
  })

  test('SaveBar: the same words are read once, and nobody finds them again at the end of the page', () => {
    vi.useFakeTimers()
    const { rerender } = show(changes('One change'))
    wait(200)
    rerender(changes('One change'))
    wait(200)
    expect(timesSaid('One change')).toBe(1)
    rerender(changes('Two changes'))
    wait(7000)
    expect([timesSaid('One change'), timesSaid('Two changes')]).toEqual([0, 1])
    wait(200)
    expect(timesSaid('Two changes')).toBe(0)
    vi.useRealTimers()
  })

  test('Launch: a start is read when it waits, and right away when it fails', async () => {
    const { rerender } = show(<Launch title="Orbit" />)
    rerender(<Launch title="Starting shop" busy />)
    await waitFor(() => expect(said()).toContain('Starting shop'))
    rerender(<Launch title="shop did not start" text="The port is taken." tone="danger" />)
    await waitFor(() =>
      expect(said('assertive')).toContain('shop did not start. The port is taken.'),
    )
    expect(said()).not.toContain('Orbit')
  })

  // React Aria hides the rest of the page from screen readers then, in one way or in the other.
  test.each([
    { what: 'Menu', list: <Menu label="More" items={[{ label: 'Rename' }]} />, opener: 'button' },
    { what: 'Combobox', list: <Combobox label="Branch" options={['main']} />, opener: 'combobox' },
  ])('$what: while its list is open, the rest is still said', async ({ list, opener }) => {
    const page = (saved: boolean) => (
      <>
        {list}
        {saved || changes('One change')}
      </>
    )
    const { rerender } = show(page(true))
    await userEvent.click(screen.getAllByRole(opener)[0]!)
    await waitFor(() => expect(document.querySelector('.ih-pop')).not.toBeNull())
    rerender(page(false))
    await waitFor(() => expect(said()).toContain('One change'))
    const place = document.querySelector('body > [aria-live=polite]')!
    expect(place.closest('[inert], [aria-hidden=true]')).toBeNull()
  })

  test('ActionBar: what it says is read when it changes, even when it said nothing at first', () => {
    const { rerender } = show(picked())
    const place = screen.getByRole('status')
    rerender(picked('2 of 5 selected'))
    expect(screen.getByRole('status')).toBe(place)
    expect(place.textContent).toBe('2 of 5 selected')
  })

  test('Notice: the message is read without its button', () => {
    show(<Notice title="A new version is ready." action={<Button>Restart</Button>} />)
    expect(screen.getByRole('status').textContent).toContain('A new version is ready.')
    expect(within(screen.getByRole('status')).queryByRole('button')).toBeNull()
  })
})

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('closes by itself, and waits while hovered or while the window is behind', () => {
    const onClose = vi.fn()
    show(
      <Toast onClose={onClose} duration={6000}>
        Ticket moved
      </Toast>,
    )
    const toast = screen.getByRole('region', { name: 'Ticket moved' })
    fireEvent.pointerEnter(toast)
    wait(9000)
    fireEvent.pointerLeave(toast)
    const focused = vi.spyOn(document, 'hasFocus').mockReturnValue(false)
    fireEvent.blur(window)
    wait(9000)
    expect(onClose).not.toHaveBeenCalled()
    focused.mockRestore()
    fireEvent.focus(window)
    wait(6000)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('leaves the time to read it, and more to reach its button', () => {
    const onClose = vi.fn()
    const { rerender } = show(
      <Toast onClose={onClose} duration={1000}>
        Ticket moved
      </Toast>,
    )
    wait(4900)
    expect(onClose).not.toHaveBeenCalled()
    wait(100)
    expect(onClose).toHaveBeenCalledOnce()
    rerender(
      <Toast onClose={onClose} duration={1000} action={{ label: 'Undo', onSelect: () => {} }}>
        Ticket closed
      </Toast>,
    )
    wait(19_900)
    expect(onClose).toHaveBeenCalledOnce()
    wait(100)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  test('is read with its action, right away when something failed', () => {
    const { rerender } = show(
      <Toast onClose={() => {}} action={{ label: 'Undo', onSelect: () => {} }}>
        Ticket moved
      </Toast>,
    )
    wait(100)
    expect(said()).toContain('Ticket moved. Undo')
    rerender(
      <Toast key="2" tone="danger" onClose={() => {}}>
        The ticket did not move
      </Toast>,
    )
    wait(100)
    expect(said('assertive')).toContain('The ticket did not move')
  })

  test('gives the focus back to where it was', () => {
    show(<WithToast />)
    act(() => button('Move').focus())
    fireEvent.click(button('Move'))
    act(() => button('Close').focus())
    fireEvent.click(button('Close'))
    expect(screen.queryByRole('region')).toBeNull()
    expect(document.activeElement).toBe(button('Move'))
  })
})
