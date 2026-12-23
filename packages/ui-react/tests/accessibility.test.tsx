import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Launch, WindowBar } from '../src/desktop'
import {
  AppBar,
  Board,
  Box,
  Button,
  Checkbox,
  Combobox,
  DateField,
  Dialog,
  Drawer,
  Field,
  List,
  ListRow,
  Notice,
  Page,
  Progress,
  SaveBar,
  Section,
  Select,
  SideNav,
  Slider,
  Stepper,
  Switch,
  Tabs,
  Toast,
  Tree,
} from '../src/index'
import { show } from './show'

/** What screen readers are told outside of the page, politely or right away. */
const said = (politeness: 'polite' | 'assertive' = 'polite') =>
  document.querySelector(`body > .ih-hidden[aria-live=${politeness}]`)?.textContent ?? ''

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const drawer = () => screen.queryByRole('complementary', { name: 'Ticket 44' })
/** The name of the current tab. */
const tab = () => screen.getByRole('tab', { selected: true }).textContent
/** The time of the fake clock goes by. */
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

/** Four items, for a row that has room for one and a half. */
const NAMES = ['One', 'Two', 'Three', 'Four']
const pages = (current: string) => (
  <AppBar nav={NAMES.map((label) => ({ label, current: label === current }))} />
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

function WithDrawer() {
  const [open, set] = React.useState(false)
  return (
    <>
      <Button onClick={() => set(true)}>Open</Button>
      <Drawer open={open} onClose={() => set(false)} title="Ticket 44">
        Nothing
      </Drawer>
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

  test('a color and an icon are also a word', () => {
    show(
      <>
        <Notice tone="danger" title="The payment failed." />
        <List>
          <ListRow tone="warn" title="Shop" />
          <ListRow tone="ok" iconLabel="Online" title="Blog" />
          <ListRow tone="ok" iconLabel="" title="Docs, online" />
        </List>
      </>,
    )
    expect(within(screen.getByRole('alert')).getByRole('img', { name: 'Failed' })).toBeTruthy()
    const [shop, blog, docs] = screen.getAllByRole('listitem')
    expect(within(shop!).getByRole('img', { name: 'To check' })).toBeTruthy()
    expect(within(blog!).getByRole('img', { name: 'Online' })).toBeTruthy()
    expect(within(docs!).queryByRole('img')).toBeNull()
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
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Services' }))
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
    expect(document.activeElement).toBe(screen.getByRole('tab', { selected: true }))
    // One stop for the tabs, then the content, which holds nothing to reach.
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'Logs' }))
  })

  test('Board: the menu of a card moves it, says it, and the focus follows', async () => {
    const user = userEvent.setup()
    show(<MovingCard />)
    await user.click(button('Move Pay'))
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

  test('Dialog: opens on the action that keeps everything, and Escape asks the app', async () => {
    const onClose = vi.fn()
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
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toBe(
      'Its tickets go with it.',
    )
    const escape = new Event('cancel', { cancelable: true })
    act(() => void dialog.dispatchEvent(escape))
    expect(onClose).toHaveBeenCalledOnce()
    expect(escape.defaultPrevented).toBe(true)
  })

  test('Drawer: takes the focus, closes with Escape from the page, and gives it back', async () => {
    const user = userEvent.setup()
    show(<WithDrawer />)
    await user.click(button('Open'))
    expect(document.activeElement).toBe(drawer())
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

  test('Slider: says its own value, once', () => {
    show(<Slider label="Volume" defaultValue={40} unit="%" />)
    expect(screen.getByRole('slider', { name: 'Volume' }).getAttribute('aria-valuetext')).toBe(
      '40%',
    )
    expect(screen.getByRole('status').getAttribute('aria-live')).toBe('off')
  })

  test('SaveBar: is read when it appears, far from what was changed', async () => {
    show(
      <SaveBar onDiscard={() => {}} onSave={() => {}}>
        2 unsaved changes
      </SaveBar>,
    )
    await waitFor(() => expect(said()).toContain('2 unsaved changes'))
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
