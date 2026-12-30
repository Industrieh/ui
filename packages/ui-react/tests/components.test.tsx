import tokens from '@industrieh/ui-styles/tokens.json'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { expect, test, vi } from 'vitest'

import { Launch, WindowBar } from '../src/desktop'
import {
  Callout,
  CodeBlock,
  Heading,
  Pager,
  Preview,
  PropsTable,
  Prose,
  Step,
  Steps,
  TableOfContents,
} from '../src/docs'
import {
  ActionBar,
  AppBar,
  Board,
  Box,
  Button,
  Combobox,
  DateField,
  Dial,
  Explain,
  Field,
  Figure,
  Footer,
  Identity,
  Menu,
  Progress,
  SaveBar,
  ScreenBar,
  Segmented,
  Select,
  Setting,
  SideNav,
  Slider,
  Stepper,
  SubNav,
  Switch,
  TabBar,
  Table,
  Tier,
  Timeline,
  Tooltip,
  Tree,
  UiProvider,
} from '../src/index'
import { show } from './show'

import launchCss from '../../ui-styles/src/components/launch.css?raw'
import popoverCss from '../../ui-styles/src/components/popover.css?raw'

test('colors used in the components exist in ui-styles', () => {
  const files = import.meta.glob<string>('../src/**/*.tsx', {
    query: '?raw',
    import: 'default',
    eager: true,
  })
  const names = Object.values(files).flatMap((text) =>
    [...text.matchAll(/var\(--([\w-]+)/g)].map((m) => m[1]!),
  )
  const known = new Set(tokens.color.tokens.map((t) => `ih-${t.name}`))
  expect(names.length).toBeGreaterThan(0)
  expect(names.filter((name) => !known.has(name))).toEqual([])
})

test('Launch: the sky has the shape of its drawing, or its names would miss the orbit', () => {
  show(<Launch title="Orbit" />)
  const drawing = document.querySelector('.ih-launch__sky svg')!.getAttribute('viewBox')!
  const [, , width, height] = drawing.split(' ')
  expect(launchCss).toContain(`aspect-ratio: ${width} / ${height};`)
})

test('Menu: opens with the keyboard, moves through items and gives the focus back', async () => {
  const user = userEvent.setup()
  const rename = vi.fn()
  show(
    <Menu
      label="Actions"
      items={[
        { label: 'Open' },
        { label: 'Rename', onSelect: rename },
        'separator',
        { label: 'Delete', danger: true },
      ]}
    />,
  )
  const button = screen.getByRole('button', { name: 'Actions' })
  button.focus()
  await user.keyboard('{Enter}')
  expect(await screen.findByRole('menu')).toBeTruthy()
  await user.keyboard('{ArrowDown}{Enter}')
  expect(rename).toHaveBeenCalledOnce()
  expect(screen.queryByRole('menu')).toBeNull()
  await vi.waitFor(() => expect(document.activeElement).toBe(button))
})

test('Select: gives the chosen value, not an event', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  show(
    <Select
      label="Status"
      defaultValue="todo"
      onChange={onChange}
      options={[
        { value: 'todo', label: 'To do', icon: 'circle' },
        { value: 'blocked', label: 'Blocked', icon: 'warning', tone: 'warn' },
      ]}
    />,
  )
  const button = screen.getByRole('button', { name: /Status/ })
  expect(within(button).getByText('To do')).toBeTruthy()
  await user.click(button)
  await user.click(await screen.findByRole('option', { name: 'Blocked' }))
  expect(onChange).toHaveBeenCalledWith('blocked')
  expect(within(button).getByText('Blocked')).toBeTruthy()
  // With its icon and its color, as in the list.
  expect(button.querySelector('.ih-warn > svg')).toBeTruthy()
})

test('Combobox: filters as you type, and says when nothing matches', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  show(
    <Combobox
      label="Branch"
      options={['main', 'feat/checkout', 'feat/search']}
      onChange={onChange}
    />,
  )
  const input = screen.getByRole('combobox', { name: 'Branch' })
  await user.type(input, 'check')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  await user.keyboard('{ArrowDown}{Enter}')
  expect(onChange).toHaveBeenCalledWith('feat/checkout')
  await user.clear(input)
  await user.type(input, 'zzz')
  expect(screen.getByText('No result')).toBeTruthy()
})

/** Machines in two groups, whose choices do not follow each other. */
const MACHINES = [
  { value: 's', label: 'Small', group: 'Shared' },
  { value: 'h', label: 'Huge', group: 'Dedicated' },
  { value: 'm', label: 'Medium', group: 'Shared' },
  { value: 'x', label: 'None of these' },
]
/** What the list shows, group by group. */
const listed = () =>
  [...screen.getByRole('listbox').children].map((part) =>
    part.matches('[role=group]')
      ? [
          document.getElementById(part.getAttribute('aria-labelledby')!)?.textContent,
          ...within(part as HTMLElement)
            .getAllByRole('option')
            .map((option) => option.textContent),
        ].join(': ')
      : part.textContent,
  )

test('Select and Combobox: the choices are under the title of their group, in the order of the list', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  show(
    <>
      <Select label="Plan" options={MACHINES} onChange={onChange} />
      <Combobox label="Machine" options={MACHINES} onChange={onChange} />
    </>,
  )
  const every = ['Shared: Small: Medium', 'Dedicated: Huge', 'None of these']
  await user.click(screen.getByRole('button', { name: /Plan/ }))
  expect(listed()).toEqual(every)
  await user.click(screen.getByRole('option', { name: 'Huge' }))
  const field = screen.getByRole('combobox', { name: 'Machine' })
  await user.click(field)
  await screen.findByRole('listbox')
  expect(listed()).toEqual(every)
  // A group with nothing left in it goes, and its title with it.
  await user.type(field, 'hu')
  expect(listed()).toEqual(['Dedicated: Huge'])
  await user.keyboard('{ArrowDown}{Enter}')
  expect(onChange.mock.calls).toEqual([['h'], ['h']])
})

test('Explain: opens with a press, reads its text, and gives the focus back', async () => {
  const user = userEvent.setup()
  show(
    <>
      <Explain text="29 for the plan.">42 euros</Explain>
      <Explain label="About the budget" text="Over 30 days." />
    </>,
  )
  const word = screen.getByRole('button', { name: '42 euros' })
  await user.tab()
  await user.keyboard('{Enter}')
  const dialog = await screen.findByRole('dialog', { name: '42 euros' })
  expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toBe(
    '29 for the plan.',
  )
  expect(document.activeElement).toBe(dialog)
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  await waitFor(() => expect(document.activeElement).toBe(word))
  await user.click(screen.getByRole('button', { name: 'About the budget' }))
  expect(screen.getByRole('dialog').textContent).toContain('Over 30 days.')
})

/** Every control that goes in a Setting, each in its own. */
const settingsOf = (disabled?: string) =>
  [
    <Switch key="a" bare>
      Sync
    </Switch>,
    <Segmented key="b" label="View" options={[{ value: 'a', label: 'Cards' }]} />,
    <Select key="c" label="Plan" options={['Small']} />,
    <Combobox key="d" label="Branch" options={['main']} />,
    <DateField key="e" label="End" />,
    <Field key="f" label="Name" />,
    <Stepper key="g" label="Copies" />,
    <Slider key="h" label="Volume" />,
  ].map((control) => (
    <Setting key={control.key} title="Setting" disabled={disabled}>
      {control}
    </Setting>
  ))
const controlsIn = () => [
  ...document.querySelectorAll('.ih-set__control :is(button, input:not([type=hidden]))'),
]

test('Setting: when it is off, so is its control, whatever it is', () => {
  const { rerender } = show(settingsOf())
  const all = controlsIn()
  expect(all.length).toBeGreaterThan(8)
  expect(all.filter((control) => control.matches(':disabled'))).toEqual([])
  rerender(settingsOf('Only online'))
  // The same ones: what was set stays.
  expect(controlsIn()).toEqual(all)
  expect(all.filter((control) => !control.matches(':disabled'))).toEqual([])
  // Nor the parts of a date, which are neither.
  expect(document.querySelector('.ih-date__part[contenteditable=true]')).toBeNull()
})

test.each([
  ['cote', 'C\u00F4te d\u2019Ivoire'],
  ["d'i", 'C\u00F4te d\u2019Ivoire'],
  ['aether', '\u00C6ther'],
])('Combobox: finds a choice as most people type it, %s for %s', async (typed, choice) => {
  show(<Combobox label="Place" options={['Paris', choice]} />)
  await userEvent.type(screen.getByRole('combobox'), typed)
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([choice])
})

test('Combobox: coming in shows every choice, whatever was chosen before', async () => {
  const user = userEvent.setup()
  show(<Combobox label="Branch" options={['main', 'feat/checkout']} defaultValue="main" />)
  await user.click(screen.getByRole('combobox', { name: 'Branch' }))
  expect(await screen.findAllByRole('option')).toHaveLength(2)
})

// A list closes when the page scrolls. With Tab, the browser scrolls to a field that is out of the
// window, and says so when it draws the page again. jsdom does neither.
test('Combobox: opens once the page has scrolled to it', async () => {
  show(<Combobox label="Branch" options={['main']} />)
  const input = screen.getByRole('combobox')
  const scrollIntoView = vi.fn()
  Object.assign(input, { scrollIntoView })
  input.addEventListener('focus', () => requestAnimationFrame(() => fireEvent.scroll(document)))
  await userEvent.tab()
  await act(() => new Promise((done) => setTimeout(done, 100)))
  expect(screen.getByRole('listbox')).toBeTruthy()
  // An app can ask for a smooth scroll, which would close the list all along.
  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'nearest' })
})

test('Combobox: what is typed takes the place of the last choice', async () => {
  const user = userEvent.setup()
  show(<Combobox label="Branch" options={['main', 'feat/checkout']} defaultValue="main" />)
  const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Branch' })
  await user.click(screen.getByRole('button', { name: /Show all/ }))
  await user.keyboard('check')
  expect(input.value).toBe('check')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  // The same once a choice was made, when the reader is still in the field.
  await user.keyboard('{ArrowDown}{Enter}')
  expect(input.value).toBe('feat/checkout')
  await user.click(screen.getByRole('button', { name: /Show all/ }))
  await user.keyboard('ma')
  expect(input.value).toBe('ma')
})

/** What scrolls around a row, the closest first. */
function scrollers(row: Element): Element[] {
  const found: Element[] = []
  for (let box = row.parentElement; box; box = box.parentElement)
    if (getComputedStyle(box).overflow === 'auto') found.push(box)
  return found
}

const ROW = '[role=option]'
/** Where the last row is in the window, once what is around it has scrolled. */
const topOf = (row: Element) => scrollers(row).reduce((top, box) => top - box.scrollTop, 1000)

/*
 * React Aria looks for the current row in the list, then asks the browser to show it. When the list
 * is not what scrolls, it also brings the whole list to the middle of the window: the page moves, and
 * a page that moves closes the list. jsdom lays nothing out: here, the list is 300px high, and its
 * last row is at 1000px. The strict mode of React plays the start of the list twice, and React Aria
 * forgets to scroll then: only an app online shows it.
 */
test.skipIf(import.meta.env.STRICT === 'yes')(
  'Combobox: opens on a choice far down without moving the page',
  async () => {
    const style = document.createElement('style')
    style.textContent = popoverCss
    document.head.append(style)
    const place = vi.spyOn(Element.prototype, 'getBoundingClientRect')
    place.mockImplementation(function (this: Element) {
      return this.matches(ROW) ? new DOMRect(0, topOf(this), 200, 36) : new DOMRect(0, 0, 200, 300)
    })
    const asked: unknown[] = []
    Element.prototype.scrollIntoView = function (this: Element, options) {
      if (this.matches('input')) return
      asked.push(options)
      const box = scrollers(this)[0]
      if (box && this.matches(ROW)) box.scrollTop += Math.max(0, topOf(this) + 36 - 300)
    }
    try {
      show(<Combobox label="Sprint" options={['Sprint 1', 'Sprint 2']} defaultValue="Sprint 2" />)
      await userEvent.click(screen.getByRole('combobox'))
      await vi.waitFor(() => expect(asked).not.toEqual([]))
      expect(topOf(screen.getByRole('option', { name: 'Sprint 2' }))).toBeLessThan(300)
      expect(asked).not.toContainEqual(expect.objectContaining({ block: 'center' }))
    } finally {
      place.mockRestore()
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
      style.remove()
    }
  },
)

const press = (name: RegExp) => userEvent.click(screen.getByRole('button', { name }))
const OPENERS = [
  { what: 'Select', it: <Select label="Team" options={['Web']} />, open: () => press(/Team/) },
  {
    what: 'Combobox',
    it: <Combobox label="Branch" options={['main']} />,
    open: () => userEvent.click(screen.getByRole('combobox')),
  },
  { what: 'DateField', it: <DateField label="End" />, open: () => press(/calendar/) },
  {
    what: 'Menu',
    it: <Menu label="More" items={[{ label: 'Rename' }]} />,
    open: () => press(/More/),
  },
  {
    what: 'Menu, open at first',
    it: <Menu label="More" items={[{ label: 'Rename' }]} defaultOpen />,
  },
  {
    what: 'Tooltip',
    it: (
      <Tooltip text="Fetch everything">
        <Button icon="refresh" label="Fetch" />
      </Tooltip>
    ),
    open: () => userEvent.tab(),
  },
]

test.each(OPENERS)(
  '$what: what opens keeps the theme of where it opens from',
  async ({ it, open }) => {
    const themeOf = async (node: React.ReactNode) => {
      const { unmount } = show(node)
      await open?.()
      const above = await vi.waitFor(() => {
        const found = document.querySelector('.ih-pop, .ih-tip')
        expect(found).not.toBeNull()
        return found!
      })
      const theme = above.closest('[data-theme]')?.getAttribute('data-theme')
      unmount()
      return theme
    }
    expect(await themeOf(<Box screen>{it}</Box>)).toBe('dark')
    expect(await themeOf(<Launch title="Orbit">{it}</Launch>)).toBe('dark')
    // Elsewhere, it follows the page, even when it changes theme.
    expect(await themeOf(<Box>{it}</Box>)).toBeUndefined()
  },
)

test('DateField: gives a date without a time, in the order of the locale', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  show(<DateField label="End" defaultValue="2026-12-27" onChange={onChange} />)
  expect(screen.getAllByRole('spinbutton').map((s) => s.textContent)).toEqual(['27', '12', '2026'])
  await user.click(screen.getByRole('button', { name: /Open the calendar/ }))
  await user.click(await screen.findByRole('button', { name: /30 December 2026/ }))
  expect(onChange).toHaveBeenCalledWith('2026-12-30')
})

test('Tooltip: names a button on focus', async () => {
  const user = userEvent.setup()
  show(
    <Tooltip text="Fetch everything" shortcut="R">
      <Button icon="refresh" label="Fetch" />
    </Tooltip>,
  )
  await user.tab()
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip.textContent).toBe('Fetch everythingR')
  expect(tooltip.querySelector('kbd')?.textContent).toBe('R')
})

test('Tooltip: its button still answers to a click, to Enter and to Space', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()
  show(
    <Tooltip text="Fetch everything">
      <Button icon="refresh" label="Fetch" onClick={onClick} />
    </Tooltip>,
  )
  await user.click(screen.getByRole('button'))
  await user.keyboard('{Enter}')
  await user.keyboard(' ')
  expect(onClick).toHaveBeenCalledTimes(3)
})

test('the words of the components follow the locale', () => {
  const tabs = [{ id: 'a', label: 'shop' }]
  const bar = <WindowBar tabs={tabs} value="a" addLabel="Open" onClose={() => {}} />
  const { unmount } = show(bar)
  expect(screen.getByRole('button', { name: 'Close shop' })).toBeTruthy()
  unmount()
  show(bar, 'fr-FR')
  expect(screen.getByRole('button', { name: 'Fermer shop' })).toBeTruthy()
})

const bars = (logo?: React.ReactNode) => (
  <>
    <AppBar name="acme" logo={logo} />
    <WindowBar tabs={[]} value={null} addLabel="Open" logo={logo} />
  </>
)
const count = (selector: string) => document.querySelectorAll(selector).length

test('AppBar and WindowBar: another logo replaces the skull, null removes it', () => {
  const { unmount } = show(bars())
  expect([count('.ih-logo'), count('.ih-mark')]).toEqual([2, 0])
  unmount()
  const other = show(bars(<img src="/acme.svg" alt="" />))
  expect([count('.ih-logo'), count('.ih-mark img')]).toEqual([0, 2])
  expect(screen.getByRole('link', { name: 'acme' })).toBeTruthy()
  other.unmount()
  show(bars(null))
  expect([count('.ih-logo'), count('.ih-mark')]).toEqual([0, 0])
  expect(screen.getByRole('link', { name: 'acme' })).toBeTruthy()
})

test('numbers follow the locale', () => {
  const numbers = (
    <>
      <Figure value={12480} label="visits" />
      <Slider label="Volume" defaultValue={40} unit="%" />
      <Slider label="Range" defaultValue={40} unit="km" />
    </>
  )
  const { unmount } = show(numbers)
  expect(screen.getByText('12,480')).toBeTruthy()
  expect(screen.getAllByRole('status').map((o) => o.textContent)).toEqual(['40%', '40\u00A0km'])
  unmount()
  show(numbers, 'fr-FR')
  expect(screen.getByText(/^12\s480$/)).toBeTruthy()
  expect(screen.getAllByRole('status')[0]!.textContent).toBe('40\u00A0%')
})

test.each([
  { what: 'Figure', it: <Figure value={1234567} label="Requests" />, number: '1,234,567' },
  { what: 'Dial', it: <Dial label="Volume" min={0} max={10000} value={1200} />, number: '1,200' },
])('$what: its number says how long it is, to be written smaller in a narrow place', (one) => {
  show(one.it)
  const { style } = screen.getByText(one.number)
  expect(style.getPropertyValue('--ih-letters')).toBe(String(one.number.length))
})

test('PropsTable: in French, a no-break space comes before the colon', () => {
  const rows = [
    { name: 'open', type: 'boolean', default: 'false', description: 'Whether it is open.' },
  ]
  show(<PropsTable label="Props" rows={rows} />, 'fr-FR')
  expect(screen.getAllByRole('cell')[1]!.textContent).toBe('Par d\u00E9faut\u00A0: false')
})

test('Board: a card changes column with the arrow keys', async () => {
  const user = userEvent.setup()
  const onMove = vi.fn()
  show(
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'To do' },
        { id: 'done', label: 'Done' },
      ]}
      cards={[{ id: '1', column: 'todo', title: 'Pay' }]}
      onMove={onMove}
    />,
  )
  screen.getByRole('button', { name: 'Pay' }).focus()
  await user.keyboard('{ArrowRight}')
  expect(onMove).toHaveBeenCalledWith('1', 'done')
})

test('Tree: two nodes that are each other’s parent are both shown, and do not freeze the page', async () => {
  const user = userEvent.setup()
  show(
    <Tree
      label="Branches"
      columns={['Main', 'Feature']}
      nodes={[
        { id: 'main', parent: null, column: 0, title: 'main' },
        { id: 'a', parent: 'b', column: 1, title: 'a' },
        { id: 'b', parent: 'a', column: 1, title: 'b' },
      ]}
    />,
  )
  await user.hover(screen.getByRole('button', { name: 'b' }))
  expect(screen.getAllByRole('button').map((node) => node.textContent)).toEqual(['main', 'a', 'b'])
})

test('Tree: each level says how many it holds, and the zoom takes its own room', () => {
  show(
    <Tree
      label="Branches"
      columns={['Main', 'Feature', 'Fix']}
      nodes={['main', 'pay', 'cart'].map((title, i) => ({
        id: title,
        parent: i ? 'main' : null,
        column: i ? 1 : 0,
        title,
      }))}
      zoom={50}
    />,
  )
  const levels = [...document.querySelectorAll('.ih-tree__column')].map(
    (level) => level.textContent,
  )
  expect(levels).toEqual(['Main 1', 'Feature 2', 'Fix 0'])
  const plan = screen.getByRole('group', { name: 'Branches' })
  expect(plan.style.transform).toBe('scale(0.5)')
  const { width, height } = plan.parentElement!.style
  const half = [plan.style.width, plan.style.height].map((side) => `${parseFloat(side) / 2}px`)
  expect([width, height]).toEqual(half)
})

/** So many days, on the fourth one. */
const period = (length: number) => (
  <Timeline
    label="A sprint"
    caption="Today"
    today={3}
    days={Array.from({ length }, (_, i) => ({ label: `${i + 1}`, value: i < 4 ? 1 : null }))}
  />
)
const daysOn = (size: 'wide' | 'narrow') =>
  [...document.querySelectorAll(`.ih-horizon__${size} .ih-timeline__day`)]
    .map((day) => day.textContent)
    .join(' ')

test('Timeline: on a phone, many days keep one name out of two, and the current one always', () => {
  const { rerender } = show(period(9))
  expect([daysOn('wide'), daysOn('narrow')]).toEqual(['1 2 3 4 5 6 7 8 9', '2 4 6 8'])
  rerender(period(8))
  expect(daysOn('narrow')).toBe('1 2 3 4 5 6 7 8')
})

test('Tier: lights as many marks as its value, and is read by its label', () => {
  show(
    <Tier value={3} max={4} label="Tier A, 3 out of 4">
      A
    </Tier>,
  )
  const tier = screen.getByRole('img', { name: 'Tier A, 3 out of 4' })
  expect(tier.querySelectorAll('.ih-tier__marks > span')).toHaveLength(4)
  expect(tier.querySelectorAll('.ih-tier__on')).toHaveLength(3)
})

test('Tier: a value out of range stays within the marks', () => {
  show(<Tier value={9} max={3} label="Top" />)
  expect(screen.getByRole('img', { name: 'Top' }).querySelectorAll('.ih-tier__on')).toHaveLength(3)
})

test('Progress: limit draws a mark at its place, small makes it thin', () => {
  show(
    <Progress
      label="64%, can be repaired up to 80%"
      total={100}
      limit={80}
      size="small"
      parts={[{ value: 64, tone: 'muted' }]}
    />,
  )
  const bar = screen.getByRole('img', { name: '64%, can be repaired up to 80%' })
  expect(bar.className).toContain('ih-progress--small')
  expect(bar.querySelector<HTMLElement>('.ih-progress__limit')?.style.left).toBe('80%')
})

test('Progress: no mark when the limit is the whole bar, no piece for a part of nothing', () => {
  const parts = [50, 0].map((value) => ({ value, tone: 'ok' as const }))
  show(<Progress label="Full" total={100} limit={100} parts={parts} />)
  expect(screen.getByRole('img', { name: 'Full' }).children).toHaveLength(1)
})

test('Identity: the name is read, the swatch is not', () => {
  show(<Identity color={2}>Harbor</Identity>)
  const name = screen.getByText('Harbor')
  expect(name.className).toContain('ih-identity--2')
  expect(name.querySelector('.ih-identity__swatch')?.getAttribute('aria-hidden')).toBe('true')
})

/** What the page of a reader has of the clipboard: a browser can refuse it, or not have it at all. */
const giveClipboard = (clipboard: { writeText: (text: string) => Promise<void> } | undefined) =>
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })

test('CodeBlock: copies the code as it was given, and says so for two seconds', async () => {
  vi.useFakeTimers()
  const writeText = vi.fn(() => Promise.resolve())
  giveClipboard({ writeText })
  show(<CodeBlock title="deploy.ts" code={'\n  if (a) {\n    b()\n  }\n\n'} />)
  const button = screen.getByRole('button', { name: 'Copy deploy.ts' })
  await act(async () => fireEvent.click(button))
  // The first line keeps its place: only what is empty around the code is gone.
  expect(writeText.mock.calls).toEqual([['  if (a) {\n    b()\n  }']])
  expect(button.getAttribute('aria-label')).toBe('Copied deploy.ts')
  act(() => vi.advanceTimersByTime(200))
  expect(document.querySelector('.ih-hidden[aria-live="polite"]')?.textContent).toContain('Copied')
  act(() => vi.advanceTimersByTime(2000))
  expect(button.getAttribute('aria-label')).toBe('Copy deploy.ts')
  vi.useRealTimers()
})

test('CodeBlock: "Copied" is for the code that was copied, two seconds after the last time', async () => {
  vi.useFakeTimers()
  giveClipboard({ writeText: () => Promise.resolve() })
  const { rerender } = show(<CodeBlock title="With bun" label="the command" code="bun add ui" />)
  const button = screen.getByRole('button')
  for (let i = 0; i < 2; i++) {
    // eslint-disable-next-line no-await-in-loop -- The second time is after the first one.
    await act(async () => fireEvent.click(button))
    act(() => vi.advanceTimersByTime(1500))
  }
  expect(button.textContent).toBe('Copied')
  // The reader chooses another tool, whose command was not copied.
  rerender(<CodeBlock title="With npm" label="the command" code="npm install ui" />)
  expect(button.textContent).toBe('Copy')
  vi.useRealTimers()
})

test.each([
  ['refused', { writeText: () => Promise.reject(new Error('NotAllowedError')) }],
  ['not there, outside HTTPS', undefined],
])('CodeBlock: with a clipboard that is %s, nothing says "Copied"', async (_, clipboard) => {
  giveClipboard(clipboard)
  show(<CodeBlock title="deploy.ts" code="b()" />)
  const button = screen.getByRole('button')
  await act(async () => fireEvent.click(button))
  expect(button.textContent).toBe('Copy')
})

/** The name of the button of a block, drawn alone. */
const nameWith = (props: Partial<React.ComponentProps<typeof CodeBlock>>, locale?: string) => {
  const { unmount } = show(<CodeBlock code="b()" {...props} />, locale)
  const name = screen.getByRole('button').getAttribute('aria-label')
  unmount()
  return name
}

test('CodeBlock: its button says which code, whatever is above it', () => {
  expect(nameWith({ title: 'app.tsx' })).toBe('Copy app.tsx')
  expect(nameWith({ title: 'app.tsx', label: 'the whole app' })).toBe('Copy the whole app')
  expect(nameWith({ title: <b>app.tsx</b> })).toBe('Copy the code')
  expect(nameWith({})).toBe('Copy the code')
  expect(nameWith({}, 'fr-FR')).toBe('Copier le code')
})

/** Stands for the browser, which says when the size of an element changes. */
function watchSizes() {
  const looks = new Set<() => void>()
  const watched = new Set<Element>()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      mine = new Set<Element>()
      tell: () => void
      constructor(tell: () => void) {
        this.tell = tell
      }
      observe = (element: Element) => {
        looks.add(this.tell)
        this.mine.add(element)
        watched.add(element)
      }
      disconnect = () => {
        looks.delete(this.tell)
        for (const element of this.mine) watched.delete(element)
      }
    },
  )
  return { watched, look: () => act(() => [...looks].map((tell) => tell())) }
}

test('CodeBlock: the keyboard reaches the code when a line is longer than it, and only then', () => {
  const { watched, look } = watchSizes()
  const { unmount } = show(<CodeBlock title="deploy.ts" code="b()" />)
  const code = document.querySelector('pre')!
  const isWide = (width: number) => {
    Object.defineProperty(code, 'scrollWidth', { value: width, configurable: true })
    look()
  }
  expect(code.tabIndex).toBe(-1)
  isWide(900)
  expect(screen.getByRole('group', { name: 'deploy.ts' })).toBe(code)
  expect(code.tabIndex).toBe(0)
  isWide(0)
  expect(code.tabIndex).toBe(-1)
  // The code too: another one, just as high, does not change the size of the block.
  expect([...watched].map((element) => element.localName)).toEqual(['pre', 'code'])
  unmount()
  expect(watched.size).toBe(0)
  vi.unstubAllGlobals()
})

test('Table: says that there is more on its right, then that something is behind the names', () => {
  const { look } = watchSizes()
  show(
    <Table label="Visits">
      <tbody>
        <tr>
          <th scope="row">shop</th>
          <td>9,340</td>
        </tr>
      </tbody>
    </Table>,
  )
  const place = screen.getByRole('table').parentElement!
  expect(document.querySelector('.ih-table-more')).toBeNull()
  Object.defineProperties(place, { scrollWidth: { value: 900 }, clientWidth: { value: 300 } })
  look()
  const marks = () => [
    document.querySelector('.ih-table-more--on') !== null,
    place.classList.contains('ih-table-scroll--moved'),
  ]
  expect(marks()).toEqual([true, false])
  const scrollTo = (left: number) => {
    place.scrollLeft = left
    fireEvent.scroll(place)
  }
  scrollTo(200)
  expect(marks()).toEqual([true, true])
  // A page zoomed in stops half a pixel before the end.
  scrollTo(599.5)
  expect(marks()).toEqual([false, true])
  vi.unstubAllGlobals()
})

test('Table: the keyboard reaches it when it is wider than its place, and only then', () => {
  const { look } = watchSizes()
  show(
    <Table label="Visits" className="own">
      <tbody>
        <tr>
          <td>9,340</td>
        </tr>
      </tbody>
    </Table>,
  )
  const table = screen.getByRole('table', { name: 'Visits' })
  expect(table.className).toBe('ih-table own')
  const place = table.parentElement!
  expect(place.tabIndex).toBe(-1)
  Object.defineProperty(place, 'scrollWidth', { value: 900 })
  look()
  expect(screen.getByRole('group', { name: 'Visits' })).toBe(place)
  expect(place.tabIndex).toBe(0)
  vi.unstubAllGlobals()
})

/** A screen with its top bar, and one at the bottom. The styles are the ones of `ui-styles`, shorter. */
const screenWith = (end?: React.ReactNode, position = 'sticky') => (
  <div className="ih-root">
    <style>{`.ih-screenbar, .ih-actionbar, .ih-savebar { position: ${position}; top: 0; bottom: 0 }
      .ih-savebar { bottom: 16px }`}</style>
    <ScreenBar title="Move" />
    {end}
  </div>
)

test('ScreenBar, ActionBar and SaveBar: say how much room they take, for what gets the focus', () => {
  const { watched, look } = watchSizes()
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(80)
  const { rerender, unmount } = show(screenWith(<ActionBar action="Next" />))
  const page = document.querySelector<HTMLElement>('.ih-root')!
  const rooms = () =>
    ['top', 'bottom'].map((side) => page.style.getPropertyValue(`--ih-room-${side}`))
  expect(rooms()).toEqual(['', ''])
  look()
  expect(rooms()).toEqual(['80px', '80px'])
  // Above the bottom of the window, and what is below it is hidden too.
  rerender(
    screenWith(
      <SaveBar onDiscard={() => {}} onSave={() => {}}>
        2 changes
      </SaveBar>,
    ),
  )
  look()
  expect(rooms()).toEqual(['80px', '96px'])
  // Gone, it takes none.
  rerender(screenWith())
  expect(rooms()).toEqual(['80px', ''])
  // In a low window, it scrolls away with the page.
  rerender(screenWith(undefined, 'relative'))
  look()
  expect(rooms()).toEqual(['0px', ''])
  unmount()
  expect(watched.size).toBe(0)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** An app with its pages at the bottom, and something to save or not. */
const appWithTabs = (saves: boolean, items = [{ label: 'Home' }]) => (
  <div className="ih-root">
    {/* jsdom works out no `calc()`: the bar is where the style of `ui-styles` puts it. */}
    <style>{`.ih-tabbar, .ih-savebar { position: sticky; bottom: 0 } .ih-savebar { bottom: 76px }`}</style>
    {saves && (
      <SaveBar onDiscard={() => {}} onSave={() => {}}>
        1 change
      </SaveBar>
    )}
    <TabBar items={items} />
  </div>
)

test('SaveBar and TabBar: the one that stands on the other counts, and leaves its room when it goes', () => {
  const { look } = watchSizes()
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(60)
  const { rerender } = show(appWithTabs(true))
  const page = document.querySelector<HTMLElement>('.ih-root')!
  const rooms = () =>
    ['bottom', 'tabs'].map((side) => page.style.getPropertyValue(`--ih-room-${side}`))
  look()
  expect(rooms()).toEqual(['136px', '60px'])
  rerender(appWithTabs(false))
  expect(rooms()).toEqual(['60px', '60px'])
  // An app without a page yet.
  rerender(appWithTabs(false, []))
  expect(rooms()).toEqual(['', ''])
  expect(screen.queryByRole('navigation')).toBeNull()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** An app whose bar stays at the top, or not. */
const appWithBar = (sticky: boolean) => (
  <div className="ih-root">
    <style>{`.ih-appbar--sticky { position: sticky; top: 0 }`}</style>
    <AppBar sticky={sticky} />
  </div>
)

test('AppBar: only says how much room it takes when it stays at the top', () => {
  const { look } = watchSizes()
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(105)
  const { rerender } = show(appWithBar(true))
  look()
  const page = document.querySelector<HTMLElement>('.ih-root')!
  expect(page.style.getPropertyValue('--ih-room-top')).toBe('105px')
  rerender(appWithBar(false))
  expect(page.style.getPropertyValue('--ih-room-top')).toBe('')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('SubNav: its pages are links, the current one says so, and none is on the page without any', () => {
  const { rerender } = show(
    <SubNav
      label="Reports"
      items={[
        { label: 'Visits', href: '/visits', current: true },
        { label: 'Errors', href: '/errors' },
      ]}
    />,
  )
  const nav = screen.getByRole('navigation', { name: 'Reports' })
  const links = within(nav).getAllByRole('link')
  expect(
    links.map((link) => [link.getAttribute('href'), link.getAttribute('aria-current')]),
  ).toEqual([
    ['/visits', 'page'],
    ['/errors', null],
  ])
  rerender(<SubNav label="Reports" items={[]} />)
  expect(screen.queryByRole('navigation')).toBeNull()
})

test('Callout: is a note, whose icon says the tone, and announces nothing', () => {
  const tones = { info: 'Note', warn: 'Warning', danger: 'Danger' } as const
  for (const [tone, word] of Object.entries(tones)) {
    const { unmount } = show(<Callout tone={tone as keyof typeof tones}>Set the region.</Callout>)
    const note = screen.getByRole('note')
    expect(within(note).getByRole('img', { name: word })).toBeTruthy()
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    unmount()
  }
})

const PARTS = [
  { id: 'start', title: 'Start' },
  { id: 'build', title: 'Build' },
  { id: 'deploy', title: 'Deploy' },
]

/** A page with these parts, and the list of them. */
const Guide = () => (
  <Prose aside={<TableOfContents items={PARTS} />}>
    {PARTS.map(({ id, title }) => (
      <Heading key={id} id={id}>
        {title}
      </Heading>
    ))}
  </Prose>
)

/**
 * A page of 2,000px seen through a window of 800px, with the titles of its parts at these places.
 * jsdom has no layout.
 */
const layOut = (scroller: Element, tops: Record<string, number>) => {
  const sizes = { scrollHeight: 2000, clientHeight: 800, scrollTop: 0 }
  for (const [name, value] of Object.entries(sizes))
    Object.defineProperty(scroller, name, { value, configurable: true, writable: true })
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const top = this.id in tops ? tops[this.id]! - scroller.scrollTop : 0
    return { top, bottom: top, left: 0, right: 0 } as DOMRect
  })
  vi.useFakeTimers()
  return {
    scroll: (top: number) => {
      scroller.scrollTop = top
      fireEvent.scroll(scroller)
      act(() => vi.advanceTimersByTime(20))
    },
    restore: () => {
      vi.useRealTimers()
      vi.restoreAllMocks()
      for (const name of Object.keys(sizes)) Reflect.deleteProperty(scroller, name)
    },
  }
}
const currentPart = () => document.querySelector('[aria-current]')?.textContent

test.each(['the page', 'a page with an overflow on its <body>', 'a box of the app'])(
  'TableOfContents: marks the part being read, down to the last one, in %s',
  (place) => {
    const inBox = place === 'a box of the app'
    const { body } = document
    if (place.includes('<body>')) {
      // The browser gives this overflow to the page: `<body>` is taller than itself, and never scrolls.
      body.style.overflowY = 'auto'
      for (const [name, value] of Object.entries({ scrollHeight: 2000, clientHeight: 800 }))
        Object.defineProperty(body, name, { value, configurable: true })
    }
    show(
      <div data-testid="box" style={inBox ? { overflowY: 'auto' } : undefined}>
        <Guide />
      </div>,
    )
    // The last title never gets to the top: the page ends before.
    const page = layOut(inBox ? screen.getByTestId('box') : document.documentElement, {
      start: 300,
      build: 900,
      deploy: 1900,
    })
    const read = [0, 150, 600, 850, 1200].map((top) => {
      page.scroll(top)
      return currentPart()
    })
    page.restore()
    body.removeAttribute('style')
    for (const name of ['scrollHeight', 'clientHeight']) Reflect.deleteProperty(body, name)
    expect(read).toEqual([undefined, 'Start', 'Start', 'Build', 'Deploy'])
  },
)

test('TableOfContents: a part that is chosen is the current one until the reader scrolls', () => {
  show(<Guide />)
  const page = layOut(document.documentElement, { start: 100, build: 1700, deploy: 1900 })
  const list = within(screen.getByRole('navigation', { name: 'On this page' }))
  // Where the browser stops, at the end of the page: the last title is the one read there.
  page.scroll(1200)
  expect(currentPart()).toBe('Deploy')
  fireEvent.click(list.getByRole('link', { name: 'Build' }))
  page.scroll(1200)
  expect(currentPart()).toBe('Build')
  // The keyboard goes on from the text.
  expect(document.activeElement).toBe(document.getElementById('build'))
  page.scroll(0)
  page.restore()
  expect(currentPart()).toBe('Start')
})

test('TableOfContents: the part that is chosen stays the current one at the end of a smooth scroll', () => {
  document.documentElement.style.scrollBehavior = 'smooth'
  show(<Guide />)
  const page = layOut(document.documentElement, { start: 100, build: 1700, deploy: 1900 })
  fireEvent.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Build' }))
  // On its way, a frame after the other, down to the end of the page.
  const onItsWay = [300, 700, 1100, 1200].map((top) => {
    page.scroll(top)
    return currentPart()
  })
  // The reader goes on by hand.
  act(() => vi.advanceTimersByTime(500))
  page.scroll(0)
  page.restore()
  document.documentElement.removeAttribute('style')
  expect(onItsWay).toEqual(['Build', 'Build', 'Build', 'Build'])
  expect(currentPart()).toBe('Start')
})

test('TableOfContents: its box opens, and closes once a part is chosen', () => {
  show(<TableOfContents label="In this guide" items={PARTS} />)
  const button = screen.getByRole('button', { name: 'In this guide' })
  const isOpen = () => button.getAttribute('aria-expanded')
  expect(document.getElementById(button.getAttribute('aria-controls')!)?.localName).toBe('ul')
  expect(isOpen()).toBe('false')
  fireEvent.click(button)
  expect(isOpen()).toBe('true')
  // In a new tab, the reader has not left this one.
  fireEvent.click(screen.getByRole('link', { name: 'Build' }), { ctrlKey: true })
  expect(isOpen()).toBe('true')
  fireEvent.click(screen.getByRole('link', { name: 'Build' }))
  expect(isOpen()).toBe('false')
})

const GUIDE = [
  {
    title: 'Start',
    items: ['Install', 'Deploy'].map((id) => ({ id, label: id, href: `#/${id}` })),
  },
  { items: [{ id: 'Roles', label: 'Roles' }] },
]

test('SideNav: its box shows the current page, and closes once another one is chosen', () => {
  const { rerender } = show(<SideNav label="Guide" groups={GUIDE} value="Install" />)
  const button = screen.getByRole('button', { name: 'Install, Guide' })
  const isOpen = () => button.getAttribute('aria-expanded')
  const list = document.getElementById(button.getAttribute('aria-controls')!)!
  expect(within(list).getByRole('link', { current: 'page' }).textContent).toBe('Install')
  expect(isOpen()).toBe('false')
  fireEvent.click(button)
  expect(isOpen()).toBe('true')
  // In a new tab, the reader has not left this page.
  fireEvent.click(within(list).getByRole('link', { name: 'Deploy' }), { ctrlKey: true })
  expect(isOpen()).toBe('true')
  // The one that is pressed goes away with the list.
  for (const [role, name] of [
    ['link', 'Deploy'],
    ['button', 'Roles'],
  ] as const) {
    const page = within(list).getByRole(role, { name })
    page.focus()
    fireEvent.click(page)
    expect(isOpen()).toBe('false')
    expect(document.activeElement).toBe(button)
    fireEvent.click(button)
  }
  rerender(<SideNav label="Guide" groups={GUIDE} value="gone" />)
  expect(button.textContent).toBe('Guide')
})

test('SideNav: in a column, the page that is chosen keeps the focus', () => {
  show(<SideNav label="Guide" groups={GUIDE} value="Install" />)
  const page = screen.getByRole('button', { name: 'Roles' })
  page.focus()
  fireEvent.click(page)
  expect(document.activeElement).toBe(page)
})

const at = (top: number, bottom: number) => () => ({ top, bottom, left: 0, right: 0 }) as DOMRect

test('SideNav: its box opens on the current page, however long the list is', () => {
  show(<SideNav label="Guide" groups={GUIDE} value="Roles" />)
  const button = screen.getByRole('button', { name: 'Roles, Guide' })
  const list = document.getElementById(button.getAttribute('aria-controls')!)!
  list.getBoundingClientRect = at(0, 300)
  within(list).getByRole('button').getBoundingClientRect = at(900, 936)
  expect(list.scrollTop).toBe(0)
  fireEvent.click(button)
  expect(list.scrollTop).toBe(660)
})

test('Footer: is the one of the page, with its links in a list', () => {
  const { rerender } = show(
    <Footer
      links={[
        { label: 'GitHub', href: 'https://github.com' },
        { label: 'Legal', href: '/legal' },
      ]}
    >
      MIT license.
    </Footer>,
  )
  const footer = within(screen.getByRole('contentinfo'))
  expect(footer.getByText('MIT license.')).toBeTruthy()
  const links = within(footer.getByRole('list')).getAllByRole('link')
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['https://github.com', '/legal'])
  rerender(<Footer links={[]} />)
  expect(screen.getByRole('contentinfo').innerHTML).toBe('')
})

test('Heading: is a title named by its words, and the link to its place', () => {
  show(
    <Prose>
      <Heading id="secrets" level={3}>
        Secrets
      </Heading>
    </Prose>,
  )
  const title = screen.getByRole('heading', { level: 3, name: 'Secrets' })
  const link = within(title).getByRole('link', { name: 'Secrets' })
  expect(link.getAttribute('href')).toBe('#secrets')
  fireEvent.click(link, { metaKey: true })
  expect(document.activeElement).toBe(document.body)
  fireEvent.click(link)
  expect(document.activeElement).toBe(title)
})

test('Prose: gives their addresses to its titles and to what is beside it', () => {
  show(
    <Prose
      hrefOf={(id) => `#/guide/${id}`}
      aside={<TableOfContents items={[{ id: 'a', title: 'Secrets' }]} />}
    >
      <Heading id="a">Secrets</Heading>
    </Prose>,
  )
  const links = screen.getAllByRole('link', { name: 'Secrets' })
  expect(links.map((link) => link.getAttribute('href'))).toEqual(['#/guide/a', '#/guide/a'])
})

test('TableOfContents, PropsTable and Pager: nothing to list, nothing on the page', () => {
  const { container } = show(
    <>
      <TableOfContents items={[]} />
      <PropsTable label="Props of Button" rows={[]} />
      <Pager />
    </>,
  )
  expect(container.innerHTML).toBe('')
})

const columns = () => screen.getAllByRole('columnheader').map((it) => it.textContent)

test('PropsTable: is a table, with a column for the defaults only when there are some', () => {
  const row = { name: 'size', type: 'string', description: 'Its height.' }
  const { rerender } = show(<PropsTable label="Props of Button" rows={[row]} />, 'fr-FR')
  const table = screen.getByRole('table', { name: 'Props of Button' })
  expect(columns()).toEqual(['Nom', 'Type', 'Description'])
  rerender(
    <PropsTable label="Props of Button" rows={[row, { ...row, name: 'tone', default: 'ok' }]} />,
  )
  expect(columns()).toEqual(['Nom', 'Type', 'Par d\u00e9faut', 'Description'])
  // As many cells as columns, even without a default: a screen reader counts them.
  const rows = within(table).getAllByRole('row').slice(1)
  expect(rows.map((it) => it.children.length)).toEqual([4, 4])
  expect(
    within(table)
      .getAllByRole('rowheader')
      .map((it) => it.textContent),
  ).toEqual(['size', 'tone'])
})

test('Steps: are a list, and each title is a real one, at the level that the app gives', () => {
  show(
    <Steps>
      <Step title="Install">
        <Box title="Command">bun add atlas</Box>
      </Step>
      <Step title="Deploy" level={2} id="deploy" />
    </Steps>,
  )
  expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(2)
  const levels = screen.getAllByRole('heading').map((it) => `${it.localName} ${it.textContent}`)
  // What is in a step goes on from its title.
  expect(levels).toEqual(['h3 Install', 'h4 Command', 'h2 Deploy#'])
  fireEvent.click(screen.getByRole('link', { name: 'Deploy' }))
  expect(document.activeElement).toBe(document.getElementById('deploy'))
})

test('Pager: says which page is the next one, after its title', () => {
  const navigate = vi.fn()
  const pager = (
    <UiProvider navigate={navigate}>
      <Pager
        previous={{ title: 'Install', href: '/install' }}
        next={{ title: 'Deploy', href: '/deploy' }}
      />
    </UiProvider>
  )
  const { unmount } = show(pager)
  screen.getByRole('navigation', { name: 'Previous and next pages' })
  const next = screen.getByRole('link', { name: 'Deploy, next page' })
  expect(screen.getByRole('link', { name: 'Install, previous page' })).toBeTruthy()
  fireEvent.click(next)
  expect(navigate.mock.calls).toEqual([['/deploy']])
  unmount()
  show(<Pager label="Guide" next={{ title: 'Deploy', href: '/deploy' }} />, 'fr-FR')
  expect(screen.getAllByRole('link')).toHaveLength(1)
  expect(screen.getByRole('link', { name: 'Deploy, page suivante' })).toBeTruthy()
  expect(screen.getByRole('navigation', { name: 'Guide' })).toBeTruthy()
})

test('Preview: is a figure, whose code is under it or in a tab', () => {
  const { rerender } = show(
    <Preview label="A button" title="button.tsx" code="<Button>Save</Button>">
      <Button>Save</Button>
    </Preview>,
  )
  const figure = within(screen.getByRole('figure', { name: 'A button' }))
  expect(figure.getByRole('button', { name: 'Save' })).toBeTruthy()
  expect(figure.getByRole('button', { name: 'Copy button.tsx' })).toBeTruthy()
  rerender(
    <Preview label="A button" title="button.tsx" code="<Button>Save</Button>" tabs>
      <Button>Save</Button>
    </Preview>,
  )
  expect(screen.queryByRole('button', { name: 'Copy button.tsx' })).toBeNull()
  fireEvent.click(screen.getByRole('tab', { name: 'Code' }))
  expect(screen.getByRole('button', { name: 'Copy button.tsx' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
})
