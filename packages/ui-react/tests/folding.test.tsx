import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Box, Button, Drawer, Field, List, ListRow, Section, Tabs } from '../src/index'
import { show } from './show'

/* What opens and closes on its own: a Box, a Section and a row of a List. */

interface Part {
  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

const PARTS: [name: string, draw: (part: Part) => React.ReactNode][] = [
  ['Box', (part) => <Box title="Advanced" collapsible {...part} />],
  ['Section', (part) => <Section title="Advanced" collapsible {...part} />],
  [
    'ListRow',
    ({ title = 'Advanced', ...part }) => (
      <List>
        <ListRow title={title} {...part} />
      </List>
    ),
  ],
]

const button = (name = 'Advanced') => screen.getByRole('button', { name })
/** What the button says that it opens. */
const body = (name?: string) =>
  document.getElementById(button(name).getAttribute('aria-controls')!)!

describe.each(PARTS)('%s', (_, draw) => {
  test('says whether it is open, and what is closed is out of reach', async () => {
    show(draw({ children: <Field label="Region" /> }))
    expect(button().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('textbox')).toBeNull()
    await userEvent.click(button())
    expect(button().getAttribute('aria-expanded')).toBe('true')
    expect(body().contains(screen.getByRole('textbox', { name: 'Region' }))).toBe(true)
  })

  test('closed, it keeps what was typed', async () => {
    show(draw({ defaultOpen: true, children: <Field label="Region" /> }))
    await userEvent.type(screen.getByRole('textbox'), 'Paris')
    await userEvent.click(button())
    await userEvent.click(button())
    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('Paris')
  })

  test('closed from the inside, its button takes the focus, and the page does not move', () => {
    const { rerender } = show(draw({ open: true, children: <Button>Done</Button> }))
    act(() => button('Done').focus())
    const focus = vi.spyOn(button(), 'focus')
    rerender(draw({ open: false, children: <Button>Done</Button> }))
    expect(document.activeElement).toBe(button())
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  test('closed while the reader is elsewhere, it leaves the focus where it is', () => {
    const { rerender } = show(draw({ open: true, children: 'Cache' }))
    const elsewhere = document.body.appendChild(document.createElement('button'))
    elsewhere.textContent = 'Next'
    act(() => elsewhere.focus())
    rerender(draw({ open: false, children: 'Cache' }))
    const focused = document.activeElement
    elsewhere.remove()
    expect(focused).toBe(elsewhere)
  })
})

test('several of them are open at once', async () => {
  show(
    <>
      {['Build', 'Deploy'].map((title) => (
        <Box key={title} collapsible title={title}>
          {title} steps
        </Box>
      ))}
    </>,
  )
  await userEvent.click(button('Build'))
  await userEvent.click(button('Deploy'))
  expect([body('Build').hidden, body('Deploy').hidden]).toEqual([false, false])
})

test('Box: the summary is read with its button while it is closed, and only then', () => {
  show(
    <Box collapsible title="Machines" count={4} summary="One too many" summaryTone="warn">
      Copies
    </Box>,
  )
  const machines = screen.getByRole('button', { name: /^Machines/ })
  const summary = document.getElementById(machines.getAttribute('aria-describedby')!)!
  expect(summary).toMatchObject({ textContent: 'One too many', hidden: false })
  // The color says it to the eye, a word to a screen reader.
  expect(screen.getByRole('img', { name: 'To check' })).toBeTruthy()
  fireEvent.click(machines)
  expect(machines.hasAttribute('aria-describedby')).toBe(false)
  expect(summary.hidden).toBe(true)
})

test('Box: its title is still one, with its level, and its footer closes with it', () => {
  show(
    <Box collapsible title="Machines" footer={<Button>Add</Button>}>
      <Section collapsible title="Advanced">
        Cache
      </Section>
    </Box>,
  )
  expect(screen.getByRole('heading', { name: 'Machines', level: 2 })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Add' })).toBeNull()
  fireEvent.click(button('Machines'))
  expect(button('Add')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Advanced', level: 3 })).toBeTruthy()
})

test('Box: what is on the right of its title is pressed on its own', () => {
  const onClick = vi.fn()
  show(
    <Box collapsible title="Machines" aside={<Button onClick={onClick}>Reset</Button>}>
      Copies
    </Box>,
  )
  fireEvent.click(button('Reset'))
  expect(onClick).toHaveBeenCalledOnce()
  expect(button('Machines').getAttribute('aria-expanded')).toBe('false')
})

test('Box and Section: without a title, nothing could open them again, so they stay open', () => {
  show(
    <Box collapsible>
      <Section collapsible>Cache</Section>
    </Box>,
  )
  expect(screen.getByText('Cache')).toBeTruthy()
  expect(screen.queryByRole('button')).toBeNull()
})

test('ListRow: what it holds takes the place of its address', () => {
  const onSelect = vi.fn()
  show(
    <List>
      <ListRow title="atlas-1" href="/atlas-1" onSelect={onSelect} selected>
        8 cores
      </ListRow>
    </List>,
  )
  expect(screen.queryByRole('link')).toBeNull()
  expect(button('atlas-1').getAttribute('aria-current')).toBe('true')
  fireEvent.click(button('atlas-1'))
  expect(onSelect).not.toHaveBeenCalled()
})

/** The button inside opens a Drawer, and closes what it is in. */
function App() {
  const [open, setOpen] = React.useState(true)
  const [drawn, setDrawn] = React.useState(false)
  return (
    <>
      <Box collapsible title="Machines" open={open} onOpenChange={setOpen}>
        <Tabs label="Kind" items={[{ id: 'a', label: 'All', content: 'Every machine' }]} />
        <Button
          onClick={() => {
            setDrawn(true)
            setOpen(false)
          }}
        >
          Add
        </Button>
      </Box>
      <Drawer open={drawn} onClose={() => setDrawn(false)} title="New machine">
        Small
      </Drawer>
    </>
  )
}

test('a Drawer opened from a part that closed gives the focus to its button', async () => {
  show(<App />)
  await userEvent.click(button('Add'))
  await userEvent.keyboard('{Escape}')
  expect(document.activeElement).toBe(button('Machines'))
})
