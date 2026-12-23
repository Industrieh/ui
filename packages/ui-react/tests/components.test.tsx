import tokens from '@industrieh/ui-styles/tokens.json'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { expect, test, vi } from 'vitest'

import { WindowBar } from '../src/desktop'
import {
  AppBar,
  Board,
  Button,
  Combobox,
  DateField,
  Figure,
  Identity,
  Menu,
  Progress,
  Select,
  Slider,
  Tier,
  Toast,
  Tooltip,
  Tree,
  UiProvider,
} from '../src/index'

const show = (node: React.ReactNode, locale = 'en-GB') =>
  render(<UiProvider locale={locale}>{node}</UiProvider>)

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
  expect((await screen.findByRole('tooltip')).textContent).toContain('Fetch everything')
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
  screen.getByRole('button', { name: /Pay/ }).focus()
  await user.keyboard('{ArrowRight}')
  expect(onMove).toHaveBeenCalledWith('1', 'done')
})

test('Tree: two nodes that are each other’s parent do not freeze the page', async () => {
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
  await user.hover(screen.getByRole('button', { name: 'main' }))
  expect(screen.getAllByRole('button')).toHaveLength(1)
})

test('Toast: closes by itself, and waits while hovered', async () => {
  vi.useFakeTimers()
  try {
    const onClose = vi.fn()
    show(
      <Toast onClose={onClose} duration={1000}>
        Ticket moved
      </Toast>,
    )
    const toast = screen.getByRole('status')
    React.act(() => {
      toast.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }))
    })
    React.act(() => vi.advanceTimersByTime(3000))
    expect(onClose).not.toHaveBeenCalled()
    React.act(() => {
      toast.dispatchEvent(new MouseEvent('pointerout', { bubbles: true }))
    })
    React.act(() => vi.advanceTimersByTime(1000))
    expect(onClose).toHaveBeenCalledOnce()
  } finally {
    vi.useRealTimers()
  }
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

test('Progress: no mark when the limit is the whole bar', () => {
  show(<Progress label="Full" total={100} limit={100} parts={[{ value: 50, tone: 'ok' }]} />)
  expect(screen.getByRole('img', { name: 'Full' }).querySelector('.ih-progress__limit')).toBeNull()
})

test('Identity: the name is read, the swatch is not', () => {
  show(<Identity color={2}>Harbor</Identity>)
  const name = screen.getByText('Harbor')
  expect(name.className).toContain('ih-identity--2')
  expect(name.querySelector('.ih-identity__swatch')?.getAttribute('aria-hidden')).toBe('true')
})
