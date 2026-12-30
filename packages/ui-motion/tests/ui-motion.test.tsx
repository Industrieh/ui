import {
  Accordion,
  Board,
  Box,
  Button,
  Dialog,
  Drawer,
  Field,
  List,
  ListRow,
  Section,
  Segmented,
  Setting,
  SideNav,
  SortableList,
  Switch,
  TabBar,
  Toast,
} from '@industrieh/ui-react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'

import { UiMotion } from '../src/index'
import { finish, HEIGHT, played, reader, running, settle, WIDTH } from './browser'

const page = document.documentElement
const ghost = () => document.querySelector<HTMLElement>('[data-ih-ghost]')
/** From where each element slides, in the order of the calls. */
const slides = () =>
  played.flatMap(({ element, frames }) =>
    'translate' in frames ? [[element.textContent, (frames.translate as string[])[0]]] : [],
  )

test('the page is only marked while it is there', () => {
  const { rerender } = render(
    <>
      <UiMotion key="a" />
      <UiMotion key="b" />
    </>,
  )
  expect(page.hasAttribute('data-ih-motion')).toBe(true)
  rerender(<UiMotion key="b" />)
  expect(page.hasAttribute('data-ih-motion')).toBe(true)
  rerender(<p />)
  expect(page.hasAttribute('data-ih-motion')).toBe(false)
})

test('it draws nothing, on a server either', () => {
  expect(renderToString(<UiMotion />)).toBe('')
})

function Panel({ children }: React.PropsWithChildren) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="shop#38">
        {children}
      </Drawer>
    </>
  )
}

test('a drawer that closes leaves a copy, that nothing can reach', async () => {
  render(
    <>
      <UiMotion />
      <Panel>
        <input type="radio" name="size" defaultChecked />
        <Field label="Title" defaultValue="Search" />
      </Panel>
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Open' }))
  await userEvent.type(screen.getByRole('textbox'), ' the catalog')
  expect(ghost()).toBeNull()

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByText('shop#38', { ignore: '[data-ih-ghost] *' })).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' }))
  expect(ghost()?.textContent).toContain('shop#38')
  expect(ghost()?.matches('[inert][aria-hidden="true"][data-ih-leaving]')).toBe(true)
  // What was typed is still there. The name of a radio button would turn off the one of the page.
  expect(ghost()?.querySelector<HTMLInputElement>('.ih-field input')?.value).toBe(
    'Search the catalog',
  )
  expect(ghost()?.querySelector('[name]')).toBeNull()
  await finish()
  expect(ghost()).toBeNull()
})

function Ask() {
  const [name, setName] = React.useState<string | null>(null)
  return (
    <>
      <Button onClick={() => setName('shop')}>Delete</Button>
      <Dialog
        open={name !== null}
        onClose={() => setName(null)}
        actions={<Button onClick={() => setName(null)}>Keep</Button>}
        title={`Delete ${name ?? 'nothing'}?`}
      >
        For good.
      </Dialog>
    </>
  )
}

test('a dialog leaves with the words that were read, even when the app changes them', async () => {
  render(
    <>
      <UiMotion />
      <Ask />
    </>,
  )
  const button = screen.getByRole('button', { name: 'Delete' })
  await userEvent.click(button)
  await settle()
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(document.activeElement).toBe(button)
  expect(screen.queryByRole('dialog')).toBeNull()
  // In the page, it already says "Delete nothing?".
  expect(ghost()?.textContent).toContain('Delete shop?')
  expect(ghost()?.popover).toBe('manual')
  await finish()
  expect(ghost()).toBeNull()
})

const Rename = ({ open, note }: { open: boolean; note: string }) => (
  <>
    <UiMotion />
    <Dialog open={open} onClose={() => {}} title="Rename" actions={<Button>Save</Button>}>
      <Field label="Name" />
      {note}
    </Dialog>
  </>
)

test('what changed in a dialog while it was open leaves with it', async () => {
  const { rerender } = render(<Rename open note="Not checked" />)
  await userEvent.type(screen.getByRole('textbox'), 'shop')
  rerender(<Rename open note="Free" />)
  await settle()
  rerender(<Rename open={false} note="" />)
  await settle()
  expect(ghost()?.textContent).toContain('Free')
  expect(ghost()?.querySelector('input')?.value).toBe('shop')
  await finish()
})

test('a dialog that leaves with its page leaves no copy', async () => {
  const { rerender } = render(
    <>
      <UiMotion />
      <section>
        <Ask />
      </section>
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
  rerender(<UiMotion />)
  await settle()
  expect(ghost()).toBeNull()
})

test('a message shown in the page is a part of it: it leaves at once', async () => {
  const { rerender } = render(
    <>
      <UiMotion />
      <Toast inline onClose={() => {}}>
        Saved
      </Toast>
      <Toast onClose={() => {}}>Moved</Toast>
    </>,
  )
  rerender(<UiMotion />)
  await settle()
  expect(document.querySelectorAll('[data-ih-ghost]')).toHaveLength(1)
  expect(ghost()?.textContent).toContain('Moved')
  await finish()
})

const ROWS = [
  { id: 'build', title: 'Build', content: 'Every branch' },
  { id: 'deploy', title: 'Deploy', content: <p>By hand</p> },
]

test('the rows of an Accordion unfold and fold', async () => {
  render(
    <>
      <UiMotion />
      <Accordion items={ROWS} />
    </>,
  )
  const build = screen.getByRole('button', { name: 'Build' })
  await userEvent.click(build)
  expect(played.map(({ frames }) => frames)).toMatchObject([
    [{ height: '0px' }, { height: `${HEIGHT}px` }],
  ])

  // One closes as the other one opens, and what is below goes straight to its place.
  await finish()
  await userEvent.click(screen.getByRole('button', { name: 'Deploy' }))
  const [closing, opening] = running()
  expect(ghost()?.textContent).toBe('Every branch')
  expect(ghost()?.id).toBe('')
  expect(closing?.element).toBe(ghost())
  expect(opening?.element.textContent).toBe('By hand')
  expect(closing?.options).toMatchObject({
    duration: opening?.options.duration,
    easing: opening?.options.easing,
  })
  await finish()
  expect(ghost()).toBeNull()
})

test('a row that opens again starts from the height that it had left', async () => {
  render(
    <>
      <UiMotion />
      <Accordion items={ROWS} defaultValue="build" />
    </>,
  )
  const build = screen.getByRole('button', { name: 'Build' })
  await userEvent.click(build)
  await userEvent.click(build)
  await settle()
  expect(ghost()).toBeNull()
  expect(running().map(({ frames }) => frames)).toMatchObject([
    [{ height: `${HEIGHT / 2}px` }, { height: `${HEIGHT}px` }],
  ])
})

test('a row that closes on its way starts from the height that it had reached', async () => {
  render(
    <>
      <UiMotion />
      <Accordion items={ROWS} />
    </>,
  )
  const build = screen.getByRole('button', { name: 'Build' })
  await userEvent.click(build)
  await userEvent.click(build)
  expect(running().map(({ frames }) => frames)).toMatchObject([
    [{ height: `${HEIGHT / 2}px` }, { height: '0px' }],
  ])
  await finish()
})

test('the list of a SideNav closes before it goes, out of reach', async () => {
  render(
    <>
      <UiMotion />
      <SideNav
        label="Guide"
        value="install"
        onSelect={() => {}}
        groups={[{ items: [{ id: 'install', label: 'Install' }] }]}
      />
    </>,
  )
  const button = document.querySelector('.ih-fold__button') as HTMLElement
  const list = document.querySelector('.ih-fold__list') as HTMLElement
  await userEvent.click(button)
  await finish()
  await userEvent.click(button)
  expect(list.inert).toBe(true)
  expect(list.style.display).not.toBe('')
  // Its button is not a choice that was on: no mark leaves it.
  expect(ghost()).toBeNull()
  await finish()
  expect(list.inert).toBe(false)
  expect(list.style.display).toBe('')
  expect(running()).toEqual([])
})

test.each([
  [
    'a Box',
    <Box key="a" collapsible title="Build">
      Every branch
    </Box>,
  ],
  [
    'a Section',
    <Section key="a" collapsible title="Build">
      Every branch
    </Section>,
  ],
  [
    'a row of a List',
    <ListRow key="a" title="Build">
      Every branch
    </ListRow>,
  ],
])('%s unfolds, then closes before it is hidden, out of reach', async (_, what) => {
  render(
    <>
      <UiMotion />
      <ul>{what}</ul>
    </>,
  )
  const button = screen.getByRole('button', { name: 'Build' })
  const body = document.getElementById(button.getAttribute('aria-controls')!)!
  /** What plays on it: comparing the elements themselves would go through the whole page. */
  const heights = () =>
    running().map(({ element, frames }) =>
      element === body
        ? (frames as Record<string, unknown>[]).map(({ height }) => String(height)).join(' to ')
        : 'something else',
    )
  await userEvent.click(button)
  expect(heights()).toEqual([`0px to ${HEIGHT}px`])

  // Closed on its way: it starts from the height that it had reached.
  await userEvent.click(button)
  expect(heights()).toEqual([`${HEIGHT / 2}px to 0px`])
  expect([body.hidden, body.inert, body.style.display]).toEqual([true, true, 'block'])
  await finish()
  expect([body.hidden, body.inert, body.style.display]).toEqual([true, false, ''])
  // Nothing was copied: what it holds is still the same.
  expect(ghost()).toBeNull()
})

test('the summary of a Box leaves as the box opens, and comes back as it closes', async () => {
  render(
    <>
      <UiMotion />
      <Box collapsible title="Build" summary="2 steps">
        Every branch
      </Box>
    </>,
  )
  const summary = document.querySelector<HTMLElement>('.ih-folding__summary')!
  const heights = () =>
    running()
      .filter(({ element }) => element === summary)
      .flatMap(({ frames }) => (frames as Record<string, unknown>[]).map(({ height }) => height))
  await userEvent.click(screen.getByRole('button', { name: 'Build' }))
  expect(heights()).toEqual([`${HEIGHT}px`, '0px'])
  await finish()
  await userEvent.click(screen.getByRole('button', { name: 'Build' }))
  expect(heights()).toEqual(['0px', `${HEIGHT}px`])
  await finish()
})

const Plan = ({ reason }: { reason?: string }) => (
  <>
    <UiMotion />
    <Setting title="Backups" disabled={reason}>
      <Switch bare>Backups</Switch>
    </Setting>
    <Segmented label="Every" disabled={reason} options={[{ value: 'day', label: 'day' }]} />
  </>
)

test('the reason of a control that is off makes room for itself, then gives it back', async () => {
  const { rerender } = render(<Plan />)
  rerender(<Plan reason="Online only" />)
  await settle()
  expect(running()).toHaveLength(2)
  for (const { element, frames } of running()) {
    expect(element.textContent).toBe('Online only')
    expect(frames).toMatchObject([{ height: '0px' }, { height: `${HEIGHT}px` }])
  }
  await finish()
  rerender(<Plan />)
  await settle()
  // The one of the Setting. The other one is gone with what was around it, and leaves its room.
  expect(document.querySelectorAll('[data-ih-ghost]')).toHaveLength(1)
  expect([ghost()?.textContent, ghost()?.id]).toEqual(['Online only', ''])
  const group = screen.getByRole('group', { name: 'Every' })
  expect(group.children).toHaveLength(1)
  expect(
    running()
      .filter(({ element }) => element === group)
      .map(({ frames }) => frames),
  ).toEqual([{ marginBottom: ['25px', '0px'] }])
  await finish()
  expect(ghost()).toBeNull()
})

const Period = () => (
  <Segmented
    label="Period"
    defaultValue="day"
    options={['day', 'week', 'year'].map((value) => ({ value, label: value }))}
  />
)

test('the mark of a Segmented goes to what is chosen, then the button draws it again', async () => {
  render(
    <>
      <UiMotion />
      <Period />
    </>,
  )
  const group = screen.getByRole('group', { name: 'Period' })
  await userEvent.click(screen.getByRole('button', { name: 'year' }))
  expect(ghost()?.parentElement).toBe(group)
  expect(played.map(({ frames }) => frames)).toEqual([{ left: [`${-2 * WIDTH}px`, '0px'] }])

  // Changed on the way: what moves it goes on, and the rest is added.
  await userEvent.click(screen.getByRole('button', { name: 'week' }))
  expect(document.querySelectorAll('[data-ih-ghost]')).toHaveLength(1)
  expect(running().map(({ frames }) => frames)).toEqual([
    { left: [`${-2 * WIDTH}px`, '0px'] },
    { left: [`${WIDTH}px`, '0px'] },
  ])
  expect(running().every(({ options }) => options.composite === 'add')).toBe(true)
  await finish()
  expect(ghost()).toBeNull()
  expect(group.hasAttribute('data-ih-gliding')).toBe(false)
})

const Pages = ({ current }: { current: string }) => (
  <>
    <UiMotion />
    <TabBar items={['Home', 'Tickets'].map((label) => ({ label, current: label === current }))} />
  </>
)

test('the mark of a TabBar goes to the page that is open', async () => {
  const { rerender } = render(<Pages current="Home" />)
  rerender(<Pages current="Tickets" />)
  await settle()
  expect(ghost()?.parentElement).toBe(document.querySelector('.ih-tabbar__row'))
  expect(played.map(({ frames }) => frames)).toEqual([{ left: [`${-WIDTH}px`, '0px'] }])
  await finish()
  expect(ghost()).toBeNull()
})

function Order({ onAsk }: { onAsk?: () => void }) {
  const [ids, setIds] = React.useState(['Lint', 'Types', 'Tests'])
  return (
    <>
      <UiMotion />
      <SortableList
        label="Order"
        items={ids.map((id) => ({ id, title: id }))}
        onReorder={onAsk ?? setIds}
      />
    </>
  )
}

test('the rows of a SortableList change places with its buttons', async () => {
  render(<Order />)
  await settle()
  await userEvent.click(screen.getByRole('button', { name: 'Move down, Lint' }))
  await settle()
  expect(slides()).toEqual([
    ['1Types', `0px ${HEIGHT}px`],
    ['2Lint', `0px ${-HEIGHT}px`],
  ])
  await finish()
})

test('a row that was dragged goes from the hand to its place, and nothing else moves', async () => {
  render(<Order />)
  await settle()
  const list = document.querySelector('.ih-sort')!
  const [grip] = document.querySelectorAll('.ih-sort__grip')
  const row = grip!.parentElement!
  // Here, every row is at the same place on the screen: only the one in hand is told apart.
  row.getBoundingClientRect = () => new DOMRect(0, row.matches('[class*="--held"]') ? 30 : 0, 0, 40)
  fireEvent.pointerDown(grip!, { button: 0, clientY: 0 })
  expect(list.className).toContain('ih-sort--held')
  fireEvent.pointerUp(grip!)
  await new Promise((done) => requestAnimationFrame(done))
  expect(slides()).toEqual([['1Lint', '0px 30px']])
  await finish()
})

const Rows = ({ names }: { names: string[] }) => (
  <>
    <UiMotion />
    <List>
      {names.map((name) => (
        <ListRow key={name} title={name} />
      ))}
    </List>
  </>
)

test('the rows of a List go to their new place, and what leaves stays first', async () => {
  const { rerender } = render(<Rows names={['atlas', 'beacon', 'relay']} />)
  await settle()
  expect(played).toEqual([])

  rerender(<Rows names={['relay', 'atlas', 'shop']} />)
  await settle()
  expect(slides()).toEqual([
    ['relay', `0px ${2 * HEIGHT}px`],
    ['atlas', `0px ${-HEIGHT}px`],
  ])
  const come = running().find(({ element }) => element.textContent === 'shop')
  expect(come?.frames).toMatchObject({ opacity: [0, 1] })
  // The last row has no line below it: the copy is not the last one.
  expect(ghost()).toBe(document.querySelector('.ih-list')?.firstElementChild)
  expect(ghost()?.textContent).toBe('beacon')
  await finish()
  expect(ghost()).toBeNull()

  // About something else: nothing comes from anywhere.
  played.length = 0
  rerender(<Rows names={['docs', 'blog']} />)
  await settle()
  expect(played).toEqual([])
})

test('a list changed again on the way does not stop what moves', async () => {
  const { rerender } = render(<Rows names={['atlas', 'beacon']} />)
  await settle()
  rerender(<Rows names={['beacon', 'atlas']} />)
  await settle()
  rerender(<Rows names={['atlas', 'beacon']} />)
  await settle()
  const moves = running().filter(({ frames }) => 'translate' in frames)
  expect(moves).toHaveLength(4)
  expect(moves.every(({ options }) => options.composite === 'add')).toBe(true)
  await finish()
})

const Tickets = ({ column }: { column: string }) => (
  <>
    <UiMotion />
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'To do' },
        { id: 'done', label: 'Done' },
      ]}
      cards={[
        { id: '38', code: 'shop#38', column, title: 'Search' },
        { id: '44', code: 'shop#44', column: 'done', title: 'Dates' },
      ]}
      onMove={() => {}}
    />
  </>
)

test('a card goes from its column to the other one', async () => {
  const { rerender } = render(<Tickets column="todo" />)
  await settle()
  rerender(<Tickets column="done" />)
  await settle()
  expect(ghost()).toBeNull()
  expect(slides().map(([, from]) => from)).toEqual([`${-WIDTH}px 0px`, `0px ${-HEIGHT}px`])
  await finish()
})

test('a card that the reader has just dropped is already there', async () => {
  const { rerender } = render(<Tickets column="todo" />)
  await settle()
  document.body.dispatchEvent(new Event('drop', { bubbles: true }))
  rerender(<Tickets column="done" />)
  await settle()
  expect(slides().map(([, from]) => from)).toEqual([`0px ${-HEIGHT}px`])
  await finish()
})

test('nothing moves for a reader who asked for less motion', async () => {
  reader.isCalm = true
  const { rerender } = render(<Rows names={['atlas', 'beacon']} />)
  rerender(<Rows names={['beacon', 'atlas']} />)
  await settle()
  rerender(
    <>
      <UiMotion />
      <Ask />
      <Accordion items={ROWS} />
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  await userEvent.click(screen.getByRole('button', { name: 'Build' }))
  await userEvent.click(screen.getByRole('button', { name: 'Build' }))
  expect(played).toEqual([])
  expect(ghost()).toBeNull()
})

test('taken away in the middle, it leaves nothing in the page', async () => {
  const { rerender } = render(
    <>
      <Period />
      <UiMotion />
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'year' }))
  expect(ghost()).not.toBeNull()
  rerender(<Period />)
  expect(ghost()).toBeNull()
  expect(document.querySelector('[data-ih-gliding]')).toBeNull()
  // Without it, the components jump, as they always did.
  played.length = 0
  await userEvent.click(screen.getByRole('button', { name: 'day' }))
  await settle()
  expect(played).toEqual([])
})
