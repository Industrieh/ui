import { fireEvent, screen, within } from '@testing-library/react'
import type * as React from 'react'
import { describe, expect, onTestFinished, test, vi } from 'vitest'

import { Launch, WindowBar } from '../src/desktop'
import {
  Accordion,
  ActionBar,
  AppBar,
  Board,
  Box,
  Button,
  Combobox,
  DateField,
  Dial,
  Dialog,
  Drawer,
  Field,
  Filters,
  Footer,
  Horizon,
  List,
  ListRow,
  Menu,
  RadioGroup,
  SaveBar,
  ScreenBar,
  Section,
  Segmented,
  SideNav,
  Slider,
  Stats,
  StepNav,
  Stepper,
  SubNav,
  Switch,
  TabBar,
  Tabs,
  Toast,
  Tree,
  UiProvider,
} from '../src/index'
import { show } from './show'

/*
 * What a click or the mouse does to each component: what shows then, and what the app is given.
 */

/** What has this name, or this text. A Horizon draws each value twice: on a wide and a narrow screen. */
const named = (name: string) => screen.queryAllByLabelText(name)[0] ?? screen.getAllByText(name)[0]!
const click = (name: string) => () => fireEvent.click(named(name))
/** Opens the Menu called "Actions", and chooses an item. */
const choose = async (name: string) => {
  click('Actions')()
  fireEvent.click(await screen.findByRole('menuitem', { name }))
}
/** Moves the thumb of a slider. */
const slide = (value: number) => () =>
  fireEvent.change(screen.getByRole('slider'), { target: { value } })

const ON = ['pressed', 'selected', 'checked', 'expanded'].map((state) => `[aria-${state}=true]`)
/** What is on, or the number that is written. */
const shown = () => {
  const places = document.querySelectorAll(
    `${ON.join()}, [type=radio]:checked, [aria-current], output, .ih-dial__text`,
  )
  const words = [...places].map((place) => (place.closest('label') ?? place).textContent)
  return [...new Set(words)].join()
}

interface Control<T> {
  /** Drawn by an app that gives the value, or that lets the component hold it. */
  draw: (props: { value?: T; defaultValue?: T; onChange: (value: T) => void }) => React.ReactNode
  start: T
  /** One after the other: what is done, what the app is given, what shows then. */
  steps: [does: () => void, gives: T, shows: string][]
}

/** The two ways to use a component that holds a value. */
function holds<T>(name: string, { draw, start, steps }: Control<T>) {
  test(`${name}: holds its value by itself, and tells the app`, () => {
    const onChange = vi.fn()
    show(draw({ defaultValue: start, onChange }))
    for (const [does, , shows] of steps) {
      does()
      expect(shown()).toBe(shows)
    }
    expect(onChange.mock.calls).toEqual(steps.map(([, gives]) => [gives]))
  })

  test(`${name}: held by the app, it changes when the app says so`, () => {
    const onChange = vi.fn()
    const { rerender } = show(draw({ value: start, onChange }))
    const [does, gives, shows] = steps[0]!
    const before = shown()
    does()
    expect(onChange.mock.calls).toEqual([[gives]])
    expect(shown()).toBe(before)
    rerender(draw({ value: gives, onChange }))
    expect(shown()).toBe(shows)
  })
}

describe('a value', () => {
  holds<string | null>('Accordion', {
    draw: (props) => (
      <Accordion
        {...props}
        items={['Fetch', 'Build'].map((title) => ({ id: title, title, content: 'Done' }))}
      />
    ),
    start: null,
    steps: [
      [click('Fetch'), 'Fetch', 'Fetch'],
      [click('Build'), 'Build', 'Build'],
      [click('Build'), null, ''],
    ],
  })

  holds<string | null>('Filters', {
    draw: ({ value, onChange }) => (
      <Filters
        label="State"
        value={value}
        onChange={onChange}
        options={['Late', 'Done'].map((label) => ({ value: label, label }))}
      />
    ),
    start: null,
    steps: [
      [click('Late'), 'Late', 'Late'],
      [click('Done'), 'Done', 'Done'],
      [click('Done'), null, ''],
    ],
  })

  for (const [name, Part] of [
    ['Box', Box],
    ['Section', Section],
    ['ListRow', ListRow],
  ] as const)
    holds(name, {
      draw: ({ value, defaultValue, onChange }) => (
        <ul>
          <Part
            collapsible={Part === ListRow ? undefined : true}
            title="Advanced"
            open={value}
            defaultOpen={defaultValue}
            onOpenChange={onChange}
          >
            Cache
          </Part>
        </ul>
      ),
      start: false,
      steps: [
        [click('Advanced'), true, 'Advanced'],
        [click('Advanced'), false, ''],
      ],
    })

  holds('Segmented', {
    draw: (props) => (
      <Segmented
        {...props}
        label="Period"
        options={['Week', 'Month'].map((label) => ({ value: label, label }))}
      />
    ),
    start: 'Week',
    steps: [
      [click('Month'), 'Month', 'Month'],
      [click('Week'), 'Week', 'Week'],
    ],
  })

  holds<string | null>('RadioGroup', {
    draw: ({ onChange, ...props }) => (
      <RadioGroup
        {...props}
        onChange={onChange}
        label="Machine"
        options={['Small', 'Large'].map((label) => ({ value: label, label }))}
      />
    ),
    start: null,
    steps: [
      [click('Large'), 'Large', 'Large'],
      [click('Small'), 'Small', 'Small'],
    ],
  })

  holds('Tabs', {
    draw: (props) => (
      <Tabs
        {...props}
        label="Branch"
        items={['Commits', 'Files'].map((label) => ({ id: label, label, content: 'None' }))}
      />
    ),
    start: 'Commits',
    steps: [
      [click('Files'), 'Files', 'Files'],
      [click('Commits'), 'Commits', 'Commits'],
    ],
  })

  holds('Switch', {
    draw: ({ value, defaultValue, onChange }) => (
      <Switch checked={value} defaultChecked={defaultValue} onChange={onChange}>
        Sound
      </Switch>
    ),
    start: false,
    steps: [
      [click('Sound'), true, 'Sound'],
      [click('Sound'), false, ''],
    ],
  })

  holds('Stepper', {
    draw: (props) => <Stepper {...props} label="Copies" max={3} reset={0} />,
    start: 2,
    steps: [
      [click('More, Copies'), 3, '3'],
      [click('Less, Copies'), 2, '2'],
      [click('Back to the start, Copies'), 0, '0'],
    ],
  })

  holds('Slider', {
    draw: (props) => <Slider {...props} label="Volume" unit="%" />,
    start: 50,
    steps: [
      [slide(70), 70, '70%'],
      [slide(0), 0, '0%'],
    ],
  })

  holds('Dial', {
    draw: (props) => <Dial {...props} label="Range" step={20} />,
    start: 40,
    steps: [
      [click('Raise, Range'), 60, '60'],
      [click('Lower, Range'), 40, '40'],
      [slide(100), 100, '100'],
    ],
  })

  holds('Horizon', {
    draw: ({ value, defaultValue, onChange }) => (
      <Horizon
        unit="GB"
        data={['Mon', 'Tue', 'Wed'].map((label, i) => ({ label, value: i }))}
        selected={value}
        defaultSelected={defaultValue}
        onSelect={onChange}
      />
    ),
    start: 0,
    steps: [
      [click('Tue'), 1, 'Tue'],
      [click('Wed'), 2, 'Wed'],
    ],
  })
})

/** Two cards, both in the first of two columns. */
const board = (props: Partial<React.ComponentProps<typeof Board>>) => (
  <Board
    label="Tickets"
    columns={['To do', 'Done'].map((label) => ({ id: label, label }))}
    cards={['Pay', 'Refund'].map((title, i) => ({ id: `${i + 1}`, column: 'To do', title }))}
    {...props}
  />
)

/** One choice among several, twice, and a number: the app holds the first value of each. */
const choices = (onChange: (value: string | number) => void) => (
  <>
    <Segmented
      label="View"
      value="Cards"
      options={['Cards', 'Table'].map((label) => ({ value: label, label }))}
      onChange={onChange}
    />
    <Tabs
      label="Parts"
      value="Branches"
      items={['Branches', 'Logs'].map((label) => ({ id: label, label, content: '' }))}
      onChange={onChange}
    />
    <RadioGroup
      label="Machine"
      value="Small"
      options={['Small', 'Large'].map((label) => ({ value: label, label }))}
      onChange={onChange}
    />
    <Stepper label="Zoom" value={50} reset={50} onChange={onChange} />
  </>
)
// By its role: a panel has the name of its tab.
const pick = (name: string) => {
  const one = ['tab', 'radio'].flatMap((role) => screen.queryAllByRole(role, { name }))[0]
  fireEvent.click(one ?? screen.getByRole('button', { name }))
}

describe('what the app is given', () => {
  test('SubNav and TabBar: nothing more than the press', () => {
    const onSelect = vi.fn()
    const items = [{ label: 'Visits', onSelect }]
    show(
      <>
        <SubNav label="Reports" items={items} />
        <TabBar items={items} />
      </>,
    )
    for (const page of screen.getAllByRole('button', { name: 'Visits' })) fireEvent.click(page)
    expect(onSelect.mock.calls).toEqual([[], []])
  })

  test('Dialog: what was typed in its form, by the name of each field', () => {
    const onSubmit = vi.fn((values: FormData) => Object.fromEntries(values))
    const onSubmitAround = vi.fn()
    show(
      // An app can draw a Dialog anywhere, in one of its own forms too.
      <div onSubmit={onSubmitAround}>
        <Dialog
          open
          onClose={() => {}}
          onSubmit={onSubmit}
          title="Rename"
          actions={<Button type="submit">Save</Button>}
        >
          <Field name="name" label="Name" defaultValue="shop" />
        </Dialog>
      </div>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit.mock.results).toEqual([{ type: 'return', value: { name: 'shop' } }])
    expect(onSubmitAround).not.toHaveBeenCalled()
  })

  test('Menu: a press on what is on or off, and the value of the new choice', async () => {
    const [onSelect, onChange] = [vi.fn(), vi.fn()]
    const options = ['English', 'French'].map((label) => ({ value: label, label }))
    show(
      <Menu
        label="Options"
        defaultOpen
        items={[
          { label: 'Live', checked: true, onSelect },
          { label: 'Language', options, value: 'English', onChange },
        ]}
      />,
    )
    fireEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Live' }))
    expect(onSelect.mock.calls).toEqual([[]])
    // The same one again is not a choice.
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }))
    fireEvent.click(screen.getByRole('button', { name: 'Options', hidden: true }))
    fireEvent.click(await screen.findByRole('menuitemradio', { name: 'French' }))
    expect(onChange.mock.calls).toEqual([['French']])
  })

  test('Segmented and Switch: nothing, once they are off', () => {
    const onChange = vi.fn()
    const options = ['Shooting', 'Fight'].map((label) => ({ value: label, label }))
    show(
      <>
        <Segmented label="Phase" options={options} onChange={onChange} disabled="Later" />
        <Switch onChange={onChange} disabled="Later">
          Charge
        </Switch>
      </>,
    )
    expect(shown()).toBe('Shooting')
    click('Fight')()
    fireEvent.click(screen.getByRole('switch'))
    expect(onChange).not.toHaveBeenCalled()
    expect(shown()).toBe('Shooting')
  })

  test('Tree: the id of the object, then nothing when it was already selected', () => {
    const onSelect = vi.fn()
    const tree = (selected: string | null) => (
      <Tree
        label="Branches"
        columns={['Main', 'Feature']}
        nodes={[
          { id: 'a', parent: null, column: 0, title: 'main' },
          { id: 'b', parent: 'a', column: 1, title: 'pay' },
        ]}
        selected={selected}
        onSelect={onSelect}
      />
    )
    const { rerender } = show(tree(null))
    click('pay')()
    rerender(tree('b'))
    expect(screen.getByRole('button', { pressed: true })).toBe(named('pay').closest('button'))
    click('pay')()
    expect(onSelect.mock.calls).toEqual([['b'], [null]])
  })

  test('Board: the id of the card', () => {
    const onSelect = vi.fn()
    show(board({ onSelect, selected: '2' }))
    expect(shown()).toBe('Refund')
    click('Pay')()
    expect(onSelect.mock.calls).toEqual([['1']])
  })

  test('SideNav: the id of the page', () => {
    const onSelect = vi.fn()
    const items = ['All', 'Late'].map((label) => ({ id: label, label }))
    show(<SideNav label="Tickets" groups={[{ items }]} value="All" onSelect={onSelect} />)
    expect(shown()).toBe('All')
    click('Late')()
    expect(onSelect.mock.calls).toEqual([['Late']])
  })

  test('Launch: the place of the name under the pointer', () => {
    const onSelect = vi.fn()
    show(<Launch title="Orbit" points={['shop', 'api']} onSelect={onSelect} />)
    fireEvent.pointerEnter(document.querySelectorAll('.ih-launch__point')[1]!)
    expect(onSelect.mock.calls).toEqual([[1]])
  })

  test('WindowBar: the id of the project, to show it or to close it', () => {
    const [onSelect, onClose] = [vi.fn(), vi.fn()]
    const tabs = ['shop', 'api'].map((label) => ({ id: label, label }))
    show(<WindowBar tabs={tabs} value="shop" {...{ onSelect, onClose }} addLabel="Open" />)
    expect(shown()).toBe('shop')
    click('api')()
    expect(onSelect.mock.calls).toEqual([['api']])
    click('Close api')()
    // The middle button of the mouse closes too, as in a browser. The right one has a menu to open.
    fireEvent(named('api'), new MouseEvent('auxclick', { bubbles: true, button: 2 }))
    fireEvent(named('shop'), new MouseEvent('auxclick', { bubbles: true, button: 1 }))
    expect(onClose.mock.calls).toEqual([['api'], ['shop']])
  })

  test('Combobox and DateField: null once the field is empty', () => {
    const onChange = vi.fn()
    show(
      <>
        <Combobox label="Branch" options={['main']} defaultValue="main" onChange={onChange} />
        <DateField label="End" defaultValue="2026-12-27" onChange={onChange} />
      </>,
    )
    const field = screen.getByRole('combobox', { name: 'Branch' })
    fireEvent.change(field, { target: { value: '' } })
    expect(onChange.mock.calls).toEqual([[null]])
    onChange.mockClear()
    for (const part of screen.getAllByRole('spinbutton'))
      for (const _ of part.textContent) fireEvent.keyDown(part, { key: 'Backspace' })
    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  test('nothing, for a click on what is already on', () => {
    const onChange = vi.fn()
    show(choices(onChange))
    for (const name of ['Cards', 'Branches', 'Small', 'Back to the start, Zoom']) pick(name)
    expect(onChange).not.toHaveBeenCalled()
  })

  test('nothing, for a click on what it has chosen by itself since', () => {
    const onChange = vi.fn()
    const view = (value: string) => (
      <Segmented
        label="View"
        value={value}
        options={['Cards', 'Table'].map((label) => ({ value: label, label }))}
        onChange={onChange}
      />
    )
    const { rerender } = show(view('Cards'))
    pick('Table')
    for (const value of ['Table', 'Cards']) rerender(view(value))
    pick('Cards')
    expect(onChange.mock.calls).toEqual([['Table']])
  })

  // It can change the value a moment later: in a transition, or once its server has answered.
  test('the last choice, even when the first one does not show yet', () => {
    const onChange = vi.fn()
    show(choices(onChange))
    const names = ['Table', 'Cards', 'Logs', 'Branches', 'Large', 'Small']
    for (const name of [...names, 'More, Zoom', 'Back to the start, Zoom']) pick(name)
    expect(onChange.mock.calls.flat()).toEqual([...names, 51, 50])
  })

  test('nothing, when it asked for nothing: each gesture still works', () => {
    const items = [{ id: 'all', label: 'All' }]
    show(
      <>
        <AppBar nav={[{ label: 'Deploys' }]} />
        {board({})}
        <Combobox label="Branch" options={['main']} defaultValue="main" />
        <DateField label="End" defaultValue="2026-12-27" />
        <Horizon unit="GB" data={[{ label: 'Mon', value: 3 }]} />
        <Launch title="Orbit" points={['shop', 'api']} />
        <RadioGroup label="Machine" options={[{ value: 'small', label: 'Small' }]} />
        <SideNav label="Tickets" groups={[{ items }]} value="all" />
        <Tree
          label="Branches"
          columns={['Main']}
          nodes={[{ id: 'main', parent: null, column: 0, title: 'main' }]}
        />
        <WindowBar tabs={[{ id: 'web', label: 'web' }]} value="web" addLabel="Open a project" />
      </>,
    )
    for (const each of screen.getAllByRole('button')) fireEvent.click(each)
    fireEvent.click(screen.getByRole('radio'))
    fireEvent.keyDown(named('Pay'), { key: 'ArrowRight' })
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '' } })
    fireEvent.keyDown(screen.getAllByRole('spinbutton')[0]!, { key: 'ArrowUp' })
    fireEvent.pointerEnter(document.querySelector('.ih-launch__point')!)
    fireEvent(named('web'), new MouseEvent('auxclick', { bubbles: true, button: 1 }))
  })

  // `close(then?: () => void)` is a good `onClose` for TypeScript: an event in `then` would break it.
  test('nothing at all, never an event, when there is nothing to tell', async () => {
    const told = vi.fn()
    const words = { onClose: told, title: 'Ticket 44' }
    show(
      <>
        <AppBar
          nav={[
            { label: 'Deploys', onSelect: told },
            { label: 'Logs', onSelect: told, href: '#logs' },
          ]}
        />
        <WindowBar tabs={[]} value={null} addLabel="Open a project" onAdd={told} />
        <SaveBar onDiscard={told} onSave={told} discardLabel="Put back" saveLabel="Save">
          2 changes
        </SaveBar>
        <Toast onClose={told} action={{ label: 'Undo', onSelect: told }}>
          Moved
        </Toast>
        <Drawer inline open {...words}>
          Nothing
        </Drawer>
        <Dialog inline open {...words} actions={<Button>Stay</Button>} />
        <Menu label="Actions" items={[{ label: 'Rename', onSelect: told }]} />
        <ScreenBar title="Move" onBack={told} backLabel="To the sites" onClose={told}>
          <StepNav
            label="Move"
            items={[
              { label: 'Machine', onSelect: told },
              { label: 'Region', onSelect: told, href: '#region' },
            ]}
          />
        </ScreenBar>
        <List>
          <ListRow title="Paris" onSelect={told} />
          <ListRow title="Oslo" onSelect={told} href="#oslo" />
        </List>
        <ActionBar backHref="#sites" onBack={told} backLabel="Sites" action="" />
      </>,
    )
    const bars = ['Deploys', 'Logs', 'Open a project', 'Put back', 'Save', 'Undo']
    const names = [...bars, 'To the sites', 'Machine', 'Region', 'Paris', 'Oslo', 'Sites']
    for (const name of names) click(name)()
    const closing = screen.getAllByRole('button', { name: 'Close' })
    for (const button of closing) fireEvent.click(button)
    await choose('Rename')
    expect(closing).toHaveLength(4)
    expect(told.mock.calls).toEqual(Array.from({ length: names.length + 5 }, () => []))
  })
})

/** What stands for the browser, given by Vitest: it can go to another address. */
declare const jsdom: { reconfigure: (settings: { url: string }) => void }

/** Every component that draws a link, in an app with a client router. */
const links = (navigate?: (path: string) => void) => (
  <UiProvider navigate={navigate}>
    <AppBar name="orbit" homeHref="/home" nav={[{ label: 'Deploys', href: '/deploys' }]} />
    <SideNav
      label="Settings"
      value="team"
      groups={[{ items: [{ id: 'team', label: 'Team', href: '/team' }] }]}
    />
    <Stats label="Tickets" items={[{ label: 'Late', value: 3, href: '/late' }]} />
    <List>
      <ListRow title="Shop" href="/shop" />
    </List>
    <Button href="/new">New</Button>
    <ScreenBar title="Move" backHref="/sites" />
    <StepNav label="Move" items={[{ label: 'Machine', href: '/machine' }]} />
    <ActionBar backHref="/back" action="" />
    <Footer links={[{ label: 'Legal', href: '/legal' }]} />
  </UiProvider>
)
/** Clicks, and says whether the browser is left to follow the link. */
const leftToBrowser = (link: Element, keys: MouseEventInit = {}) => {
  let left = false
  const look = (e: Event) => {
    left = !e.defaultPrevented
    e.preventDefault()
  }
  window.addEventListener('click', look, { once: true })
  fireEvent.click(link, keys)
  return left
}

describe('a link', () => {
  test('goes through the router of the app: the page is not loaded again', () => {
    const navigate = vi.fn()
    show(links(navigate))
    const all = screen.getAllByRole('link')
    expect(all.map((link) => leftToBrowser(link))).toEqual(all.map(() => false))
    const paths = ['/home', '/deploys', '/team', '/late', '/shop', '/new', '/sites', '/machine']
    expect(navigate.mock.calls.flat()).toEqual([...paths, '/back', '/legal'])
  })

  test('goes through it in a page shown inside another one, with Firefox too', () => {
    const navigate = vi.fn()
    show(
      <UiProvider navigate={navigate}>
        <Button href="/logs">Logs</Button>
      </UiProvider>,
    )
    const logs = screen.getByRole('link')
    // There, Firefox gives this one to a link that has none.
    Object.defineProperty(logs, 'target', { value: '_parent' })
    expect(leftToBrowser(logs)).toBe(false)
    expect(navigate).toHaveBeenCalledWith('/logs')
  })

  test('is followed by the browser when the app has no router', () => {
    show(links())
    const all = screen.getAllByRole('link')
    expect(all.map((link) => leftToBrowser(link))).toEqual(all.map(() => true))
  })

  test('is left to the browser for a new tab, another site, a download, a place in the page', () => {
    const navigate = vi.fn()
    show(
      <UiProvider navigate={navigate}>
        <Button href="/logs">Logs</Button>
        <Button href="/logs" target="_blank">
          In a new tab
        </Button>
        <Button href="https://github.com/logs">On GitHub</Button>
        <Button href="/logs.txt" download>
          As a file
        </Button>
        <Button href="mailto:help@orbit.dev">By mail</Button>
        <Button href="#logs">Below</Button>
        <Button href={`${location.href}#logs`}>Below, written in full</Button>
        <Button href="/logs" onClick={(e) => e.preventDefault()}>
          By the app
        </Button>
      </UiProvider>,
    )
    const [logs, ...others] = screen.getAllByRole('link')
    for (const key of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])
      expect(leftToBrowser(logs!, { [key]: true })).toBe(true)
    const byApp = others.pop()!
    expect(others.map((link) => leftToBrowser(link))).toEqual(others.map(() => true))
    expect(leftToBrowser(byApp)).toBe(false)
    expect(navigate).not.toHaveBeenCalled()
  })

  test('written in full leads to the same page: a router does not know the site of its app', async () => {
    const navigate = vi.fn()
    const { origin } = location
    show(
      <UiProvider navigate={navigate}>
        <Button href={origin}>Home</Button>
        <Button href={`${origin}/logs?late=1#today`}>Logs</Button>
        <Menu label="Actions" items={[{ label: 'Billing', href: `${origin}/billing` }]} />
      </UiProvider>,
    )
    for (const link of screen.getAllByRole('link')) expect(leftToBrowser(link)).toBe(false)
    await choose('Billing')
    const paths = ['/', '/logs?late=1#today', '/billing']
    expect(navigate.mock.calls).toEqual(paths.map((path) => [path]))
  })

  test('goes through the router in a desktop app too, whose address has no origin', async () => {
    const before = location.href
    jsdom.reconfigure({ url: 'tauri://localhost/' })
    onTestFinished(() => jsdom.reconfigure({ url: before }))
    const navigate = vi.fn()
    show(
      <UiProvider navigate={navigate}>
        <Button href="/logs">Logs</Button>
        <Button href="mailto:help@orbit.dev">By mail</Button>
        <Menu label="Actions" items={[{ label: 'Billing', href: '/billing' }]} />
      </UiProvider>,
    )
    expect(screen.getAllByRole('link').map((link) => leftToBrowser(link))).toEqual([false, true])
    await choose('Billing')
    expect(navigate.mock.calls).toEqual([['/logs'], ['/billing']])
  })

  test('of a Menu follows the same rules, although React Aria draws it', async () => {
    const navigate = vi.fn()
    const items = ['/billing', '#logs'].map((href) => ({ label: href, href }))
    show(
      <UiProvider navigate={navigate}>
        <Menu label="Actions" items={items} />
      </UiProvider>,
    )
    await choose('/billing')
    await choose('#logs')
    expect(navigate.mock.calls).toEqual([['/billing']])
    expect(location.hash).toBe('#logs')
  })

  test('is never a bare <a>, which would load the page again', () => {
    const files = import.meta.glob<string>('../src/components/*.tsx', {
      query: '?raw',
      import: 'default',
      eager: true,
    })
    const drawing = Object.keys(files).filter((name) => /<a\b(?!>`)/.test(files[name]!))
    expect(drawing).toEqual(['../src/components/link.tsx'])
  })
})

const column = (name: string) => screen.getByRole('group', { name })

/** The names of the objects of a Tree that are dimmed. */
const dimmed = () =>
  [...document.querySelectorAll('.ih-node--dim .ih-node__name')].map((name) => name.textContent)
/** How many links of a Tree this path draws. */
const linksOf = (path: Element) => path.getAttribute('d')!.match(/M/g)!.length

describe('the mouse', () => {
  test('Board: a card goes to the column where it is dropped', () => {
    const onMove = vi.fn()
    show(board({ onMove }))
    const dataTransfer = { setData: vi.fn(), effectAllowed: '' }
    const drop = (to: string) => {
      fireEvent.dragStart(within(column('To do')).getByRole('button', { name: 'Refund' }), {
        dataTransfer,
      })
      // Prevented: without it, the browser refuses the drop.
      expect(fireEvent.dragOver(column(to))).toBe(false)
      expect(fireEvent.drop(column(to))).toBe(false)
      expect(document.querySelector('.ih-card--held, .ih-board__col--over')).toBeNull()
    }
    drop('To do')
    expect(onMove).not.toHaveBeenCalled()
    drop('Done')
    expect(onMove.mock.calls).toEqual([['2', 'Done']])
    // Firefox only drags what carries data.
    expect(dataTransfer.setData).toHaveBeenCalledWith('text/plain', '2')
  })

  test('Tree: over an object, what it is attached to is lit and the rest is dimmed', () => {
    show(
      <Tree
        label="Branches"
        columns={['Main', 'Feature']}
        nodes={[
          { id: 'main', parent: null, column: 0, title: 'main' },
          { id: 'pay', parent: 'main', column: 1, title: 'pay' },
          { id: 'cart', parent: 'main', column: 1, title: 'cart' },
        ]}
      />,
    )
    const pay = screen.getByRole('button', { name: /^pay/ })
    const lit = document.querySelector('.ih-tree__lit')!
    fireEvent.pointerEnter(pay)
    expect(dimmed()).toEqual(['cart'])
    // One of the two links.
    expect(linksOf(lit)).toBe(1)
    expect(linksOf(lit.previousElementSibling!)).toBe(2)
    expect(lit.previousElementSibling!.getAttribute('d')).toContain(lit.getAttribute('d'))
    fireEvent.pointerLeave(pay)
    expect(dimmed()).toEqual([])
    expect(lit.getAttribute('d')).toBe('M0 0')
  })

  test('Tree: a name that is cut is shown whole, and the others are not said twice', () => {
    show(
      <Tree
        label="Branches"
        columns={['Main']}
        nodes={['main', 'feat/checkout-with-a-card'].map((title) => ({
          id: title,
          parent: null,
          column: 0,
          title,
        }))}
      />,
    )
    const title = (name: string) => {
      const node = named(name).closest('button')!
      fireEvent.pointerEnter(node)
      return node.title
    }
    // jsdom measures nothing: only the long name is wider than its place.
    vi.spyOn(named('feat/checkout-with-a-card'), 'scrollWidth', 'get').mockReturnValue(200)
    expect(title('feat/checkout-with-a-card')).toBe('feat/checkout-with-a-card')
    expect(title('main')).toBe('')
  })

  test('Dial: it follows the pointer until its button is let go', () => {
    const onChange = vi.fn()
    show(<Dial label="Range" defaultValue={50} onChange={onChange} />)
    const grip = document.querySelector<HTMLElement>('.ih-dial__grip')!
    grip.setPointerCapture = vi.fn()
    vi.spyOn(grip, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 240, 206))
    const left = { clientX: 0, clientY: 116 }
    const right = { clientX: 240, clientY: 116 }
    fireEvent.pointerMove(grip, left)
    expect(shown()).toBe('50')
    fireEvent.pointerDown(grip, left)
    expect(shown()).toBe('17')
    // Even when the pointer leaves the dial.
    expect(grip.setPointerCapture).toHaveBeenCalledOnce()
    fireEvent.pointerMove(grip, right)
    // Still on the same step: nothing new to tell.
    fireEvent.pointerMove(grip, { ...right, clientY: 116.5 })
    expect(shown()).toBe('83')
    fireEvent.pointerUp(grip)
    fireEvent.pointerMove(grip, left)
    expect(shown()).toBe('83')
    expect(onChange.mock.calls).toEqual([[17], [83]])
  })
})
