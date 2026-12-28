import { act, createEvent, fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Launch } from '../src/desktop'
import {
  Accordion,
  ActionBar,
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
  Kbd,
  List,
  ListRow,
  Page,
  Progress,
  RadioGroup,
  ScreenBar,
  Section,
  Segmented,
  Select,
  Setting,
  SideNav,
  Slider,
  Stats,
  StepNav,
  Stepper,
  Switch,
  Tabs,
  Tier,
  Timeline,
  Toast,
  Tree,
  UiProvider,
} from '../src/index'
import { show } from './show'

/*
 * What an app does sooner or later: data that arrives late, a list that is empty, a move that is
 * refused, a number that is not round. Nearly every test here was a bug first.
 */

const button = (name: string | RegExp) => screen.getByRole('button', { name })
/** Lets time pass, on a fake clock, and what it changes show. */
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
/** The columns of a Board. */
const COLUMNS = [
  { id: 'todo', label: 'To do' },
  { id: 'doing', label: 'In progress' },
  { id: 'done', label: 'Done' },
]
/** The place of a value on a bar, or its width: "40%". */
const styleOf = (element: Element | null) => element?.getAttribute('style') ?? ''

/** The settings that hold a number, as when nobody touched them yet. */
const settings = (min: number, max: number) => (
  <>
    <Stepper label="Copies" min={min} max={max} />
    <Slider label="Volume" min={min} max={max} />
    <Dial label="Range" min={min} max={max} />
  </>
)
/** What they say. */
const numbersIn = (container: Element) =>
  [...container.querySelectorAll('output, .ih-dial__text')].map((value) => value.textContent)

/** The rays of a Horizon and of a Timeline that show these values. */
function raysOf(...values: number[]) {
  const days = values.map((value, i) => ({ label: `${i}`, value }))
  const { container, unmount } = show(
    <>
      <Horizon unit="GB" data={days} />
      <Timeline label="Hours" caption="Today" today={2} days={days} />
    </>,
  )
  const rays = [...container.querySelectorAll('.ih-horizon__ray')]
  unmount()
  return rays.map((ray) => ray.getAttribute('d'))
}

/** The same names in Tabs, each with its content, and in a Segmented. */
const choices = (...names: string[]) => (
  <>
    <Tabs
      label="Service"
      items={names.map((name) => ({ id: name, label: name, content: `${name} here` }))}
    />
    <Segmented label="View" options={names.map((name) => ({ value: name, label: name }))} />
  </>
)
/** A Tree of branches that are attached to nothing. */
const branches = (...titles: string[]) => (
  <Tree
    label="Branches"
    columns={['Main']}
    nodes={titles.map((title) => ({ id: title, parent: null, column: 0, title }))}
  />
)
/** What the server of an app sends, where `null` stands for what is not there. */
const sent = (missing?: undefined) => {
  const look = { tone: missing, icon: missing }
  return (
    <>
      <Filters label="State" options={[{ value: 'late', label: 'Late', ...look }]} />
      <Stats label="Today" items={[{ label: 'Late', value: 3, href: missing, ...look }]} />
      <Board
        label="Tickets"
        columns={[{ id: 'todo', label: 'To do', ...look }]}
        cards={[{ id: '1', column: 'todo', title: 'Cart', note: 'Late', noteTone: missing }]}
        onMove={missing}
      />
      <Dial label="Range" value={missing} defaultValue={40} />
      <Slider label="Zoom" value={missing} defaultValue={40} />
      <Stepper label="Copies" value={missing} defaultValue={40} reset={missing} />
      <Progress label="Disk" total={100} parts={[{ value: 40, tone: 'ok' }]} limit={missing} />
      <AppBar name="shop" nav={missing} />
      <ListRow title="Cart" href={missing} selected={missing} onSelect={missing} />
      <RadioGroup
        label="Machine"
        options={[{ value: 'a', label: 'Small', detail: missing, disabled: missing }]}
      />
      <ScreenBar title="Move" onBack={missing} backHref={missing} onClose={missing}>
        <StepNav label="Move" items={[{ label: 'Site', href: missing, onSelect: missing }]} />
      </ScreenBar>
      <ActionBar action="Next" onBack={missing} backHref={missing} />
    </>
  )
}
/** Every place for a content that can be left out, with the same one in each. */
const places = (content?: React.ReactNode) => (
  <>
    <Page title="Deploys" note={content} action={content}>
      <Button icon="plus" label="Add">
        {content}
      </Button>
    </Page>
    <Section title={content}>Text</Section>
    <Box title={content} aside={content} footer={content}>
      Text
    </Box>
    <Box title="Errors" count={content}>
      {content}
    </Box>
    <List>
      <ListRow title="Sync" tags={content} detail={content} aside={content} />
    </List>
    <Accordion
      items={[{ id: 'a', title: 'Sync', detail: content, aside: content, content: 'Text' }]}
    />
    <EmptyState title="Nothing yet" action={content}>
      {content}
    </EmptyState>
    <Figure value={3} label="Errors" trend={content} />
    <ScreenBar title="Move" aside={content}>
      {content}
    </ScreenBar>
    <ActionBar action="Next">{content}</ActionBar>
    <RadioGroup
      label="Machine"
      options={[{ value: 'a', label: 'Small', detail: content, aside: content }]}
    />
    <Setting title="Sync" hint={content}>
      Text
    </Setting>
    <Tier value={2} max={3} label="2 of 3">
      {content}
    </Tier>
    <SideNav
      label="Places"
      value="a"
      groups={[{ items: [{ id: 'a', label: 'All', value: content }] }]}
    />
    <Board
      label="Tickets"
      columns={[{ id: 'todo', label: 'To do', aside: content }]}
      cards={[{ id: '1', column: 'todo', title: 'Cart', aside: content, note: content }]}
    />
    <Tree
      label="Branches"
      columns={['Main']}
      nodes={[
        { id: 'm', parent: null, column: 0, title: 'main', tag: content, detail: content },
        { id: 'n', parent: null, column: 0, title: 'next', aside: content },
      ]}
    />
    <Drawer open inline title="Ticket" footer={content} onClose={vi.fn()}>
      Text
    </Drawer>
    <Dialog open inline title="Leave?" actions={<Button>Stay</Button>} onClose={vi.fn()}>
      {content}
    </Dialog>
    <Launch title="Orbit" text={content}>
      {content}
    </Launch>
  </>
)
/** A Box and a Section, with a field in each. */
const parts = (title?: string) => (
  <>
    <Box title={title}>
      <input />
    </Box>
    <Section title={title}>
      <input />
    </Section>
  </>
)

describe('data that arrives late', () => {
  test('AppBar: pages that come after the bar are in sight once reached', () => {
    const { rerender } = show(<AppBar name="shop" />)
    rerender(
      <AppBar name="shop" nav={['One', 'Two'].map((label) => ({ label, href: `/${label}` }))} />,
    )
    const row = screen.getByRole('navigation')
    vi.spyOn(row, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 40))
    const last = screen.getByRole('link', { name: 'Two' })
    vi.spyOn(last, 'getBoundingClientRect').mockReturnValue(new DOMRect(150, 0, 60, 40))
    act(() => last.focus())
    expect(row.scrollLeft).toBeGreaterThan(0)
  })

  test('Tree: an object that comes later has its place', () => {
    const { rerender } = show(branches())
    rerender(branches('main', 'next'))
    const nodes = screen.getAllByRole('button')
    expect(nodes.map((node) => [node.textContent, node.style.top])).toEqual([
      ['main', '44px'],
      ['next', '138px'],
    ])
  })

  test('Horizon: the highest value is lit, even when the values come later', () => {
    const { rerender } = show(<Horizon unit="visits" data={[]} />)
    const data = [
      { label: 'Mon', value: 10 },
      { label: 'Tue', value: 30 },
    ]
    rerender(<Horizon unit="visits" data={data} />)
    // Drawn twice, for a computer and for a phone.
    for (const lit of screen.getAllByRole('button', { pressed: true }))
      expect(lit.textContent).toBe('Tue')
  })

  test('Tabs and Segmented: the first choice is on once it is there, and stays on', () => {
    const { rerender } = show(choices())
    rerender(choices('Logs', 'Team'))
    rerender(choices('Alerts', 'Logs', 'Team'))
    expect(screen.getByRole('tabpanel').textContent).toBe('Logs here')
    expect(screen.getByRole('button', { pressed: true }).textContent).toBe('Logs')
  })

  test('Box and Section: a title that comes later leaves what they hold as it was', () => {
    const { rerender } = show(parts())
    const fields = screen.getAllByRole('textbox')
    rerender(parts('Release'))
    expect(screen.getAllByRole('textbox')).toEqual(fields)
    for (const field of fields) expect(field.isConnected).toBe(true)
  })

  test('UiProvider: a language that comes later does not start the app again', () => {
    const app = <Switch>Sync</Switch>
    const { rerender } = show(<UiProvider>{app}</UiProvider>)
    fireEvent.click(screen.getByRole('switch'))
    rerender(<UiProvider locale="fr-FR">{app}</UiProvider>)
    expect(screen.getByRole('switch', { checked: true })).toBeTruthy()
  })
})

describe('nothing to show, or nothing left', () => {
  test('Tabs: the first one takes over when the current one is gone', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const items = ['Logs', 'Alerts', 'Team'].map((name) => ({
      id: name,
      label: name,
      content: `${name} here`,
    }))
    show(<Tabs label="Service" value="Gone" items={items} onChange={onChange} />)
    expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Logs')
    expect(screen.getByRole('tabpanel').textContent).toBe('Logs here')
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Logs' }))
    await user.keyboard('{ArrowLeft}')
    expect(onChange).toHaveBeenCalledWith('Team')
  })

  test('Tabs and Segmented: without items, nothing breaks', () => {
    expect(() => show(<Tabs label="Service" items={[]} />)).not.toThrow()
    expect(() => show(<Segmented label="View" options={[]} />)).not.toThrow()
  })

  test('null in the data of an app is the same as nothing', () => {
    const { container, rerender } = show(sent(null as unknown as undefined))
    const drawn = container.innerHTML
    rerender(sent())
    expect(drawn).toBe(container.innerHTML)
  })

  // `errors > 0 && errors` gives `false`, and two of them in a row an array.
  test.each([[false], [null], [''], [[false, null]]])(
    'a content of %j leaves nothing behind',
    (nothing) => {
      const { container, rerender } = show(places(nothing))
      const drawn = container.innerHTML
      rerender(places())
      expect(drawn).toBe(container.innerHTML)
    },
  )

  test('a content of 0 is drawn like any other', () => {
    const { container, rerender } = show(places(0))
    const drawn = container.innerHTML
    rerender(places('zero'))
    expect(drawn).toBe(container.innerHTML.replaceAll('zero', '0'))
  })

  test('names that are still empty are not taken for the same one', () => {
    const empty = { label: '', value: '…' }
    show(
      <>
        <Stats label="Builds" items={[empty, empty]} />
        <Tree label="Services" columns={['', '']} nodes={[]} />
        <SideNav
          label="Settings"
          value=""
          groups={[
            { title: '', items: [] },
            { title: '', items: [] },
          ]}
        />
      </>,
    )
    // React also complains when two items have the same key: see `setup.ts`.
    expect(screen.getAllByText('…')).toHaveLength(2)
  })

  test('Tabs: what is typed in one does not show in the next', () => {
    const items = ['shop', 'blog'].map((name) => ({
      id: name,
      label: name,
      content: <Field label={`Note on ${name}`} />,
    }))
    show(<Tabs label="Project" items={items} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Only for shop' } })
    fireEvent.click(screen.getByRole('tab', { name: 'blog' }))
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Note on blog' }).value).toBe('')
  })

  test('HealthBars: without a day, no negative width', () => {
    show(<HealthBars label="No day yet" days={[]} />)
    const bars = screen.getByRole('img', { name: 'No day yet' })
    expect(Number(bars.getAttribute('width'))).toBeGreaterThanOrEqual(0)
    expect(bars.getAttribute('viewBox')).not.toContain('-')
  })

  test('Launch: the moon stays on the orbit when no name is chosen', () => {
    show(<Launch title="Orbit" points={['shop', 'blog']} selected={-1} />)
    expect(styleOf(screen.getByText('shop'))).toMatch(/--ih-x: \d/)
    expect(document.body.innerHTML).not.toMatch(/NaN|undefined/)
  })

  test('Dialog and Drawer: closed, neither is there, even in the page', () => {
    const closed = { open: false, inline: true, title: 'shop', onClose: () => {} }
    const { container } = show(
      <>
        <Dialog {...closed} actions={<Button>Stay</Button>} />
        <Drawer {...closed}>Nothing</Drawer>
      </>,
    )
    expect(container.innerHTML).toBe('')
  })

  test('Slider and Dial: a range of a single value draws', () => {
    show(
      <>
        <Slider label="Volume" min={5} max={5} value={5} />
        <Dial label="Range" min={5} max={5} value={5} />
      </>,
    )
    expect(document.body.innerHTML).not.toContain('NaN')
  })
})

describe('numbers', () => {
  test('Stepper: steps of a tenth stay round', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    show(<Stepper label="Opacity" defaultValue={0.2} max={1} step={0.1} onChange={onChange} />)
    await user.click(button('More, Opacity'))
    await user.click(button('More, Opacity'))
    expect(onChange.mock.calls).toEqual([[0.3], [0.4]])
  })

  test('Dial: never leaves its steps, even when they do not fall on the highest value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    show(<Dial label="Range" defaultValue={6} max={10} step={3} onChange={onChange} />)
    const more = button('Raise, Range')
    await user.click(more)
    await user.click(more)
    expect(onChange.mock.calls).toEqual([[9]])
    expect(more.getAttribute('aria-disabled')).toBe('true')
  })

  test('Progress: a total below one is still a total', () => {
    show(<Progress label="Half" total={0.5} parts={[{ value: 0.25, tone: 'ok' }]} />)
    expect(styleOf(screen.getByRole('img', { name: 'Half' }).firstElementChild)).toContain('50%')
  })

  test('Slider: a value out of range does not draw past the ends, and is said as it is', () => {
    show(<Slider label="Volume" value={150} />)
    expect(styleOf(screen.getByRole('slider'))).toContain('100%')
    expect(screen.getByRole('status').textContent).toBe('150')
  })

  test('a setting that nobody touched is in its range, even when the range comes later', () => {
    const { container, rerender } = show(settings(100, 200))
    expect(numbersIn(container)).toEqual(['100', '100', '100'])
    rerender(settings(0, 80))
    expect(numbersIn(container)).toEqual(['0', '50', '0'])
  })

  test('Horizon and Timeline: values below one stand as far apart as larger ones', () => {
    expect(raysOf(0.02, 0.05, 0.08)).toEqual(raysOf(2, 5, 8))
  })

  test('Dial: turned a bit too far, it stays at the end and does not jump to the other one', () => {
    show(<Dial label="Range" min={100} max={200} defaultValue={160} />)
    const grip = document.querySelector<HTMLElement>('.ih-dial__grip')!
    // As large as the drawing, so that a pixel is one of its units, and not at the top of the page.
    vi.spyOn(grip, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 500, 240, 206))
    grip.setPointerCapture = () => {}
    /** Aims at an angle from the top, clockwise. */
    const aim = (event: 'pointerDown' | 'pointerMove', degrees: number) => {
      const angle = (degrees * Math.PI) / 180
      const [clientX, clientY] = [150 + 100 * Math.sin(angle), 616 - 100 * Math.cos(angle)]
      fireEvent[event](grip, { clientX, clientY })
      return Number(screen.getByRole<HTMLInputElement>('slider').value)
    }
    const turn = (...angles: number[]) => angles.map((angle) => aim('pointerMove', angle))
    expect(aim('pointerDown', 81)).toBe(180)
    expect(turn(130, 178, 182, 200)).toEqual([198, 200, 200, 200])
    // Further than the gap at the bottom, it is under the pointer again.
    expect(turn(270)).toEqual([117])
    expect(turn(230, 182, 178, 160)).toEqual([102, 100, 100, 100])
  })

  test('Dial: only the main button of the mouse turns it', () => {
    const onChange = vi.fn()
    show(<Dial label="Range" defaultValue={60} onChange={onChange} />)
    const grip = document.querySelector<HTMLElement>('.ih-dial__grip')!
    grip.setPointerCapture = () => {}
    fireEvent.pointerDown(grip, { button: 2 })
    fireEvent.pointerMove(grip)
    expect(onChange).not.toHaveBeenCalled()
  })

  test('a percentage is written as each language writes it', () => {
    const zoom = <Stepper label="Zoom" value={40} unit="%" />
    const written = (locale: string) => {
      const { unmount } = show(zoom, locale)
      const text = screen.getByRole('status').textContent
      unmount()
      return text
    }
    expect(['en-GB', 'fr-FR', 'de-DE'].map(written)).toEqual(['40%', '40\u00A0%', '40\u00A0%'])
  })

  test.each([
    ['en-GB', '1,240'],
    ['de-DE', '1.240'],
  ])('%s: a count is written as in this language, and a text as it is', (locale, written) => {
    const { container } = show(
      <>
        <Counter>{1240}</Counter>
        <Segmented
          label="Filter"
          options={[
            { value: 'all', label: '', count: 1240 },
            // From an app without TypeScript.
            { value: 'late', label: '', count: '99+' as unknown as number },
          ]}
        />
        <Stats label="Tickets" items={[{ label: '', value: 1240 }]} />
        <Counter>1240</Counter>
      </>,
      locale,
    )
    expect(container.textContent?.trim()).toBe(`${written} ${written} 99+${written}1240`)
  })

  test.each([
    ['0.0004', 0.0004],
    ['99.9995', 99.9995],
    ['-0.3', -0.3],
    // Without the noise of binary arithmetic, nor a sign on zero.
    ['0.3', 0.1 + 0.2],
    ['0', Math.round(-0.3)],
  ])('%s is written as it is', (written, value) => {
    const { container } = show(
      <>
        <Counter>{value}</Counter>
        <Figure value={value} label="" />
      </>,
    )
    expect(container.textContent).toBe(written + written)
  })

  test('Stepper: a small step always shows another number', () => {
    show(<Stepper label="Rate" step={0.0005} defaultValue={0} />)
    const shown = [1, 2, 3].map(() => {
      fireEvent.click(button('More, Rate'))
      return screen.getByRole('status').textContent
    })
    expect(shown).toEqual(['0.0005', '0.001', '0.0015'])
  })
})

describe('fields', () => {
  const EMPTY_ERROR = { error: '', hint: 'Shown in the tab.' }

  test('an empty error is no error: the hint stays, nothing is marked', () => {
    show(
      <>
        <Field label="Name" {...EMPTY_ERROR} />
        <Combobox label="Branch" options={['main']} {...EMPTY_ERROR} />
        <DateField label="End" {...EMPTY_ERROR} />
      </>,
    )
    expect(screen.getAllByText('Shown in the tab.')).toHaveLength(3)
    expect(document.querySelectorAll('[aria-invalid=true],[data-invalid]')).toHaveLength(0)
  })

  test('Field: a description of the app is read with the error, not in its place', () => {
    show(
      <>
        <Field label="Email" aria-describedby="terms" error="Add an extension, like .com" />
        <p id="terms">Never shared.</p>
      </>,
    )
    const ids = screen.getByRole('textbox').getAttribute('aria-describedby')!.split(' ')
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
      'Add an extension, like .com',
      'Never shared.',
    ])
  })

  test('Select: clearing a form gives no made-up value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    show(
      <form>
        <Select label="Team" name="team" options={['Web', 'Data']} onChange={onChange} />
        <button type="reset">Clear</button>
      </form>,
    )
    await user.click(button(/Team/))
    await user.click(await screen.findByRole('option', { name: 'Data' }))
    await user.click(button('Clear'))
    expect(onChange.mock.calls).toEqual([['Data']])
    expect(within(button(/Team/)).queryByText('Data')).toBeNull()
  })

  test('Select: a form that went back to its start sends the choice it shows', () => {
    const { container } = show(
      <form>
        <Select label="Plan" name="plan" options={['free', 'team']} defaultValue="free" />
        <Select label="Server" name="server" options={['Paris', 'Lyon']} value="Lyon" />
        <Select label="Team" name="team" options={['Web', 'Data']} />
        <Select label="City" name="city" options={['Paris', 'Lyon']} value="Lyon" disabled />
      </form>,
    )
    const form = container.querySelector('form')!
    const values = () => Object.fromEntries(new FormData(form))
    const shown = { plan: 'free', server: 'Lyon', team: '' }
    expect(values()).toEqual(shown)
    // What React does once the `action` of a form is over.
    act(() => form.reset())
    expect(values()).toEqual(shown)
  })

  test('Select: held by the app, it can start empty', () => {
    show(<Select label="Team" value={null} placeholder="Choose a team" options={['Web']} />)
    expect(within(button(/Team/)).getByText('Choose a team')).toBeTruthy()
  })

  test('Checkbox: only the app takes the partial state off, not a click', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const sprint = (partial: boolean) => (
      <Checkbox label="The whole sprint" checked={false} partial={partial} onChange={onChange} />
    )
    const { rerender } = show(sprint(true))
    const box = screen.getByRole<HTMLInputElement>('checkbox')
    await user.click(box)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(box.indeterminate).toBe(true)
    rerender(sprint(false))
    expect(box.indeterminate).toBe(false)
  })

  test('Checkbox: a ref of the app does not break the partial state', () => {
    const ref = React.createRef<HTMLInputElement>()
    show(<Checkbox label="The whole sprint" partial ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('checkbox'))
    expect(ref.current?.indeterminate).toBe(true)
  })

  test('Button: a ref reaches the button, or the link', () => {
    const [ref, link] = [React.createRef<HTMLButtonElement>(), React.createRef<HTMLAnchorElement>()]
    show(
      <>
        <Button ref={ref}>Send</Button>
        <Button ref={link} href="/tickets">
          Tickets
        </Button>
      </>,
    )
    expect(ref.current).toBe(button('Send'))
    expect(link.current).toBe(screen.getByRole('link', { name: 'Tickets' }))
  })
})

/** A Board with these cards, by title, and a field of the app below. Only the app moves a card. */
const board = (columns: Record<string, string>) => (
  <>
    <Board
      label="Tickets"
      columns={COLUMNS}
      cards={Object.entries(columns).map(([title, column]) => ({ id: title, title, column }))}
      onMove={() => {}}
    />
    <input aria-label="Search" />
  </>
)
const search = () => screen.getByRole('textbox')
/** Asks to move a card to the next column. */
const ask = (card: string) => fireEvent.keyDown(button(card), { key: 'ArrowRight' })
/** What screen readers were told since the last time. */
const heard = async () => {
  await wait(200)
  const lines = [...document.querySelectorAll('body > .ih-hidden[aria-live=polite] > *')]
  for (const line of lines) line.remove()
  return lines.map((line) => line.textContent)
}

const drag = (card: string) =>
  fireEvent.dragStart(button(card), { dataTransfer: { setData: () => {} } })
/** What a browser tells when a card that is dragged goes from one thing to another. */
const leave = (from: Element, to: Element) => {
  const event = createEvent.dragLeave(from)
  Object.defineProperty(event, 'relatedTarget', { value: to })
  fireEvent(from, event)
}

describe('Board', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('a move that the app refuses is not announced, and never takes the focus back', async () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    ask('Pay')
    act(() => search().focus())
    rerender(board({ Pay: 'todo' }))
    expect(document.activeElement).toBe(search())
    expect(await heard()).toEqual([])
  })

  test('a move that takes a moment is announced once made, and the focus follows', async () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    ask('Pay')
    // The app draws something else while the server answers.
    rerender(board({ Pay: 'todo' }))
    expect(await heard()).toEqual([])
    rerender(board({ Pay: 'doing' }))
    expect(document.activeElement).toBe(button('Pay'))
    expect(await heard()).toEqual(['Moved to In progress'])
  })

  test('a move that comes late leaves the focus where the reader went', async () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    ask('Pay')
    act(() => search().focus())
    rerender(board({ Pay: 'doing' }))
    expect(document.activeElement).toBe(search())
    expect(await heard()).toEqual(['Moved to In progress'])
  })

  test('two moves asked in a row are both announced', async () => {
    const { rerender } = show(board({ Pay: 'todo', Refund: 'doing' }))
    ask('Pay')
    ask('Refund')
    rerender(board({ Pay: 'doing', Refund: 'doing' }))
    rerender(board({ Pay: 'doing', Refund: 'done' }))
    expect(await heard()).toEqual(['Moved to In progress', 'Moved to Done'])
  })

  test('a card that someone else moves is not announced, even after a move that was refused', async () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    ask('Pay')
    rerender(board({ Pay: 'todo' }))
    rerender(board({ Pay: 'done' }))
    expect(await heard()).toEqual([])
    expect(document.activeElement).toBe(document.body)
  })

  test('the focus goes with its card, whoever moves it', () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    rerender(board({ Pay: 'done' }))
    expect(document.activeElement).toBe(button('Pay'))
    act(() => button('Move Pay').focus())
    rerender(board({ Pay: 'doing' }))
    expect(document.activeElement).toBe(button('Pay'))
  })

  test('the focus goes with its card, even while the reader is in another window', () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    // What the browser tells then: the card remains the one that has the focus in this window.
    fireEvent.blur(button('Pay'))
    rerender(board({ Pay: 'done' }))
    expect(document.activeElement).toBe(button('Pay'))
  })

  test('a card that the reader left takes no focus when it moves', () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    act(() => button('Pay').blur())
    rerender(board({ Pay: 'done' }))
    expect(document.activeElement).toBe(document.body)
  })

  test('a card that comes back takes no focus', () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    act(() => button('Pay').focus())
    rerender(board({}))
    rerender(board({ Pay: 'todo' }))
    expect(document.activeElement).toBe(document.body)
  })

  test('a column is lit while a card is over it, and no longer once the card is out of the board', () => {
    show(board({ Pay: 'todo' }))
    const done = screen.getByRole('group', { name: 'Done' })
    const lit = () => done.matches('.ih-board__col--over')
    fireEvent.dragOver(done)
    expect(lit()).toBe(false)
    drag('Pay')
    fireEvent.dragOver(done)
    leave(done, within(done).getByText('Nothing here'))
    expect(lit()).toBe(true)
    leave(done, search())
    expect(lit()).toBe(false)
  })

  test.each<{ does: string; meanwhile: Record<string, string> }>([
    { does: 'moves', meanwhile: { Refund: 'doing', Pay: 'doing' } },
    { does: 'takes away', meanwhile: { Refund: 'doing' } },
  ])('a card that the app $does while it is dragged is let go', ({ meanwhile }) => {
    const { rerender } = show(board({ Refund: 'doing', Pay: 'todo' }))
    const done = screen.getByRole('group', { name: 'Done' })
    drag('Pay')
    fireEvent.dragOver(done)
    expect(document.querySelector('.ih-card--held')).toBe(button('Pay'))
    // In its new column it is another element, and the browser never says that the drag is over.
    rerender(board(meanwhile))
    rerender(board({ Refund: 'doing', Pay: 'todo' }))
    expect(document.querySelector('.ih-card--held, .ih-board__col--over')).toBeNull()
    // The drop comes too late, and moves nothing.
    fireEvent.drop(done)
  })

  test('a card that is gone once it was asked to move is not announced', async () => {
    const { rerender } = show(board({ Pay: 'todo' }))
    ask('Pay')
    rerender(board({}))
    expect(await heard()).toEqual([])
  })
})

/** A Toast above two fields of the app. `undone`: "Undo" was pressed, and its button is gone. */
const undoable = (state: 'moved' | 'undone' | 'gone', onClose = () => {}) => (
  <>
    <input aria-label="Before" />
    <input aria-label="After" />
    {state !== 'gone' && (
      <Toast
        onClose={onClose}
        duration={5000}
        action={state === 'moved' ? { label: 'Undo', onSelect: () => {} } : undefined}
      >
        {state === 'moved' ? 'Moved' : 'Move undone'}
      </Toast>
    )}
  </>
)

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('waits while the focus is inside, even when the pointer leaves', async () => {
    const onClose = vi.fn()
    show(
      <Toast onClose={onClose} duration={6000}>
        Ticket moved
      </Toast>,
    )
    const toast = screen.getByRole('region')
    fireEvent.pointerEnter(toast)
    act(() => button('Close').focus())
    fireEvent.pointerLeave(toast)
    await wait(20_000)
    expect(onClose).not.toHaveBeenCalled()
    act(() => button('Close').blur())
    await wait(6000)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test.each([
    {
      who: 'the pointer',
      comes: () => fireEvent.pointerEnter(screen.getByRole('region')),
      leaves: () => fireEvent.pointerLeave(screen.getByRole('region')),
    },
    {
      who: 'the focus',
      comes: () => act(() => button('Close').focus()),
      leaves: () => act(() => button('Close').blur()),
    },
    {
      who: 'another window',
      comes: () => vi.spyOn(document, 'hasFocus').mockReturnValue(false),
      leaves: () => {
        vi.spyOn(document, 'hasFocus').mockReturnValue(true)
        fireEvent.focus(window)
      },
    },
  ])('starts its time over once $who has gone', async ({ comes, leaves }) => {
    const onClose = vi.fn()
    show(
      <Toast onClose={onClose} duration={6000}>
        Ticket moved
      </Toast>,
    )
    await wait(3000)
    comes()
    await wait(8000)
    leaves()
    await wait(5900)
    expect(onClose).not.toHaveBeenCalled()
    await wait(100)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('closes in time when the app draws again meanwhile, and starts over with new words', async () => {
    const onClose = vi.fn()
    const toast = (ticket: string) => (
      <Toast onClose={onClose} duration={6000}>
        <Kbd>{ticket}</Kbd> moved
      </Toast>
    )
    const { rerender } = show(toast('shop#44'))
    await wait(3000)
    rerender(toast('shop#44'))
    await wait(2000)
    rerender(toast('shop#45'))
    await wait(5900)
    expect(onClose).not.toHaveBeenCalled()
    rerender(toast('shop#45'))
    await wait(100)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('goes on with its time when the button that had the focus is gone', async () => {
    const onClose = vi.fn()
    const { rerender } = show(undoable('moved', onClose))
    act(() => button('Undo').focus())
    rerender(undoable('undone', onClose))
    await wait(5000)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('goes on with its time when the button that was under the pointer is gone', async () => {
    const onClose = vi.fn()
    const { rerender } = show(undoable('moved', onClose))
    fireEvent.pointerEnter(screen.getByRole('region'))
    rerender(undoable('undone', onClose))
    await wait(60_000)
    expect(onClose).not.toHaveBeenCalled()
    // What a browser tells then: the pointer left the toast, and nothing of the button.
    fireEvent(screen.getByRole('region'), new Event('pointerleave'))
    await wait(5000)
    expect(onClose).toHaveBeenCalledOnce()
  })

  test('takes no focus from where the reader went, even when its button was gone first', () => {
    const { rerender } = show(undoable('moved'))
    act(() => screen.getByRole('textbox', { name: 'Before' }).focus())
    act(() => button('Undo').focus())
    rerender(undoable('undone'))
    const after = screen.getByRole('textbox', { name: 'After' })
    act(() => after.focus())
    rerender(undoable('gone'))
    expect(document.activeElement).toBe(after)
  })

  test('gives the focus back to nobody once the reader has left it', () => {
    const { rerender } = show(undoable('moved'))
    act(() => screen.getByRole('textbox', { name: 'Before' }).focus())
    act(() => button('Undo').focus())
    act(() => button('Undo').blur())
    rerender(undoable('gone'))
    expect(document.activeElement).toBe(document.body)
  })

  test('stays when its time has no end', async () => {
    const onClose = vi.fn()
    show(
      <Toast onClose={onClose} duration={Infinity}>
        Ticket moved
      </Toast>,
    )
    await wait(60_000)
    expect(onClose).not.toHaveBeenCalled()
  })

  test('waits for the reader when it appears while they are in another window', async () => {
    const focus = vi.spyOn(document, 'hasFocus').mockReturnValue(false)
    const onClose = vi.fn()
    show(
      <Toast onClose={onClose} duration={6000}>
        Deployment finished
      </Toast>,
    )
    await wait(60_000)
    expect(onClose).not.toHaveBeenCalled()
    focus.mockReturnValue(true)
    act(() => void window.dispatchEvent(new Event('focus')))
    await wait(6000)
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe('keys that belong to something else', () => {
  test('Alt and an arrow go back in the browser: they move no card and change no tab', () => {
    const onMove = vi.fn()
    const onChange = vi.fn()
    show(
      <>
        <Board
          label="Tickets"
          columns={COLUMNS}
          cards={[{ id: '1', column: 'done', title: 'Pay' }]}
          onMove={onMove}
        />
        <Tabs
          label="Branch"
          items={['Commits', 'Files'].map((label) => ({ id: label, label, content: label }))}
          onChange={onChange}
        />
      </>,
    )
    for (const place of [button('Pay'), screen.getByRole('tab', { name: 'Commits' })])
      expect(fireEvent.keyDown(place, { key: 'ArrowLeft', altKey: true })).toBe(true)
    expect(onMove).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
  })

  test('an arrow that moves a card or changes the tab does not scroll the page as well', () => {
    show(
      <>
        <Board
          label="Tickets"
          columns={COLUMNS}
          cards={[{ id: '1', column: 'todo', title: 'Pay' }]}
          onMove={() => {}}
        />
        {choices('Logs', 'Team')}
      </>,
    )
    const [card, tab] = [button('Pay'), screen.getByRole('tab', { name: 'Logs' })]
    for (const place of [card, tab])
      expect(fireEvent.keyDown(place, { key: 'ArrowRight' })).toBe(false)
    // Nowhere to go on this side: the arrow is not for the board.
    expect(fireEvent.keyDown(card, { key: 'ArrowLeft' })).toBe(true)
  })

  test.each([
    ['a letter', { key: 'e' }],
    // It takes back the word.
    ['Escape while a word is being composed', { key: 'Escape', isComposing: true }],
  ])('%s closes nothing', (_, key) => {
    const onClose = vi.fn()
    show(
      <>
        <Drawer open onClose={onClose} title="Ticket 44">
          <Field label="Name" />
        </Drawer>
        <Toast onClose={onClose}>Moved</Toast>
      </>,
    )
    for (const place of [screen.getByRole('textbox'), screen.getByRole('region')])
      expect(fireEvent.keyDown(place, key)).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
  })

  test('Escape in a Dialog closes it, and not the Drawer that opened it', () => {
    const onClose = vi.fn()
    const confirm = (
      <Dialog open onClose={() => {}} title="Delete ticket 44?" actions={<Button>Keep</Button>} />
    )
    show(
      <>
        <Drawer open onClose={onClose} title="Ticket 44" footer={confirm}>
          Nothing
        </Drawer>
        <Drawer inline open onClose={onClose} title="Ticket 45" footer={confirm}>
          Nothing
        </Drawer>
      </>,
    )
    // Left alone, the key reaches the browser, which closes the dialog.
    for (const keep of screen.getAllByRole('button', { name: 'Keep' }))
      expect(fireEvent.keyDown(keep, { key: 'Escape' })).toBe(true)
    expect(onClose).not.toHaveBeenCalled()
  })

  // In Next.js, React listens on the document itself: stopping an event there does not stop the
  // other listeners of the document. Marking it as handled tells them.
  test('Escape is marked as handled by what it closes, and nothing else hears it', () => {
    const [drawer, toast, app] = [vi.fn(), vi.fn(), vi.fn()]
    window.addEventListener('keydown', app)
    show(
      <>
        <Drawer open onClose={drawer} title="Ticket 44">
          Nothing
        </Drawer>
        <Toast onClose={toast}>Moved</Toast>
      </>,
    )
    const heardBy = () => [drawer, toast, app].map((each) => each.mock.calls.length)
    expect(fireEvent.keyDown(screen.getByRole('region'), { key: 'Escape' })).toBe(false)
    expect(heardBy()).toEqual([0, 1, 0])
    expect(fireEvent.keyDown(screen.getByRole('complementary'), { key: 'Escape' })).toBe(false)
    expect(heardBy()).toEqual([1, 1, 0])
    window.removeEventListener('keydown', app)
  })
})

describe('languages', () => {
  // Northern Frisian, whose code starts like the one of French.
  test.each([
    ['fr-CA', 'Fermer'],
    ['frr-DE', 'Close'],
  ])('%s: the words are in the right one', (locale, close) => {
    show(<Toast onClose={() => {}}>Moved</Toast>, locale)
    expect(button(close)).toBeTruthy()
  })
})

describe('structure', () => {
  test('ids of the app with a space still tie a row and a tab to their content', async () => {
    const user = userEvent.setup()
    show(
      <>
        <Accordion items={[{ id: 'my row', title: 'fix/footer', content: 'Rebase' }]} />
        <Tabs label="Branch" items={[{ id: 'my tab', label: 'Commits', content: '4 commits' }]} />
      </>,
    )
    await user.click(button('fix/footer'))
    const id = button('fix/footer').getAttribute('aria-controls')!
    expect(id).not.toContain(' ')
    expect(document.getElementById(id)).toMatchObject({ textContent: 'Rebase', hidden: false })
    expect(screen.getByRole('tabpanel', { name: 'Commits' })).toBeTruthy()
  })

  test('AppBar: a page without an address is a button, which leads nowhere by itself', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    show(<AppBar nav={[{ label: 'Tickets', current: true, onSelect }]} />)
    await user.click(button('Tickets'))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(button('Tickets').getAttribute('aria-current')).toBe('page')
  })

  test('AppBar: with nothing to skip to, its first button does nothing', () => {
    show(<AppBar name="shop" />)
    fireEvent.click(button('Skip to the content'))
    expect(document.activeElement).toBe(document.body)
  })

  test('AppBar: an empty address is the one of this page, as for any link', () => {
    show(<AppBar nav={[{ label: 'Tickets', href: '' }]} />)
    expect(screen.getByText('Tickets').tagName).toBe('A')
  })

  test('a Section with a title hands its level down', () => {
    show(
      <Box title="Release" flush>
        <Section title="New">
          <Board label="Tickets" columns={[{ id: 'todo', label: 'To do' }]} cards={[]} />
        </Section>
      </Box>,
    )
    expect(screen.getByRole('heading', { name: /To do/ }).tagName).toBe('H4')
  })

  // The style makes that link as large as the row: two of them would hide one another.
  test('ListRow: only the link of its title covers the row, even one that the app gives', () => {
    show(
      <List>
        <ListRow
          title="Cart"
          href="/cart"
          tags={<a href="/web">Web</a>}
          detail={<a href="/maya">Maya Chen</a>}
          aside={<a href="/log">Log</a>}
        />
        <ListRow title={<a href="/pay">Pay</a>} tags={<a href="/api">Api</a>} />
      </List>,
    )
    const covering = screen.getAllByRole('link').filter((a) => a.closest('.ih-row__name'))
    expect(covering.map((a) => a.textContent)).toEqual(['Cart', 'Pay'])
  })

  test('Avatar: an initial is a whole character', () => {
    show(<Avatar name="😀 Reed" />)
    expect(screen.getByRole('img').textContent).toBe('😀R')
  })

  test('Figure: a number that is not there yet leaves its place empty', () => {
    const { container } = show(<Figure value={null!} label="Visits" />)
    expect(container.textContent).toBe('Visits')
  })

  test.each([null, ' '])('Avatar: nobody, when the data of the app says %j', (name) => {
    show(<Avatar name={name!} />)
    const nobody = screen.getByRole('img', { name: 'Nobody' })
    expect(nobody.textContent).toBe('')
    expect(nobody.className).toContain('ih-avatar--none')
  })
})
