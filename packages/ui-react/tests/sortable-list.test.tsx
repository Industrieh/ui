import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { SortableList } from '../src/index'
import { show } from './show'

const NAMES = ['Lint', 'Types', 'Tests', 'Build']
const itemsOf = (names: string[]) => names.map((name) => ({ id: name, title: name }))

/** An app that holds the order. */
function Steps({ onReorder }: { onReorder?: (ids: string[]) => void }) {
  const [names, setNames] = React.useState(NAMES)
  return (
    <SortableList
      label="Steps"
      items={itemsOf(names)}
      onReorder={(ids) => {
        onReorder?.(ids)
        setNames(ids)
      }}
    />
  )
}

const button = (name: string) => screen.getByRole('button', { name })
const written = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) => element.textContent)
const order = () => written('.ih-sort__title')

/** An app that takes its time, or that decides otherwise. */
const steps = (names: string[]) => (
  <SortableList label="Steps" items={itemsOf(names)} onReorder={() => {}} />
)

/** What is said since the last time. */
const heard = async () => {
  await act(() => vi.advanceTimersByTimeAsync(200))
  const lines = [...document.querySelectorAll('body > .ih-hidden[aria-live] > div')]
  for (const line of lines) line.remove()
  return lines.map((line) => line.textContent)
}

// First: what the other tests say comes a moment later, in the middle of the next one.
describe('what is said', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })
  test('the new rank, once the app has made the move, maybe later', async () => {
    const { rerender } = show(steps(NAMES))
    fireEvent.click(button('Move down, Lint'))
    rerender(steps(NAMES))
    expect(await heard()).toEqual([])
    rerender(steps(['Types', 'Lint', 'Tests', 'Build']))
    expect(await heard()).toEqual(['Lint, now 2 of 4'])
    rerender(steps(NAMES))
    expect(await heard()).toEqual([])
  })

  test('nothing of a row that someone else moved, or that is gone', async () => {
    const { rerender } = show(steps(NAMES))
    fireEvent.click(button('Move down, Lint'))
    rerender(steps(['Types', 'Tests', 'Build', 'Lint']))
    fireEvent.click(button('Move up, Build'))
    rerender(steps(['Types', 'Tests', 'Lint']))
    expect(await heard()).toEqual([])
  })

  test('in French too', async () => {
    const { rerender } = show(steps(NAMES), 'fr-FR')
    fireEvent.click(button('Descendre, Lint'))
    rerender(steps(['Types', 'Lint', 'Tests', 'Build']))
    expect(await heard()).toEqual(['Lint, maintenant 2 sur 4'])
  })
})

test('moves a row by one place with its buttons, and gives every id in the new order', () => {
  const onReorder = vi.fn()
  show(<Steps onReorder={onReorder} />)
  expect(screen.getByRole('list', { name: 'Steps' })).toBeTruthy()
  fireEvent.click(button('Move down, Lint'))
  fireEvent.click(button('Move up, Build'))
  expect(order()).toEqual(['Types', 'Lint', 'Build', 'Tests'])
  expect(written('.ih-sort__rank')).toEqual(['1', '2', '3', '4'])
  expect(onReorder.mock.calls).toEqual([
    [['Types', 'Lint', 'Tests', 'Build']],
    [['Types', 'Lint', 'Build', 'Tests']],
  ])
})

test('the arrow keys move it too, the focus follows, and it stops at each end', async () => {
  const onReorder = vi.fn()
  show(<Steps onReorder={onReorder} />)
  const up = button('Move up, Tests')
  act(() => up.focus())
  await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{Enter}')
  expect(order()).toEqual(['Tests', 'Lint', 'Types', 'Build'])
  expect(onReorder).toHaveBeenCalledTimes(2)
  // Off, it keeps the focus.
  expect(document.activeElement).toBe(up)
  expect(up.getAttribute('aria-disabled')).toBe('true')
  // Alt and an arrow belong to the browser.
  await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
  expect(onReorder).toHaveBeenCalledTimes(2)
})

test('says nothing of an empty list, and moves nothing in a list of one row', () => {
  const { rerender } = show(<SortableList label="Steps" items={[]} onReorder={() => {}} />)
  expect(screen.queryByRole('list')).toBeNull()
  rerender(<SortableList label="Steps" items={itemsOf(['Lint'])} onReorder={() => {}} />)
  expect(order()).toEqual(['Lint'])
  expect(screen.queryByRole('button')).toBeNull()
})

const HEIGHT = 50
const grip = (at: number) => document.querySelectorAll('.ih-sort__grip')[at]!
/** How far each row is from its place. */
const shifts = () =>
  [...document.querySelectorAll<HTMLElement>('.ih-sort__row')].map((row) => row.style.translate)

describe('dragged by its handle', () => {
  beforeEach(() => {
    // jsdom has no layout: one row below the other, from the top of the page.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const rows = [...document.querySelectorAll('.ih-sort__row')]
      return new DOMRect(0, Math.max(0, rows.indexOf(this)) * HEIGHT, 300, HEIGHT)
    })
  })
  afterEach(() => {
    vi.restoreAllMocks()
  })
  test('the others make room for it, then it is dropped there', () => {
    const onReorder = vi.fn()
    show(<Steps onReorder={onReorder} />)
    fireEvent.pointerDown(grip(0), { button: 0, clientY: 25 })
    fireEvent.pointerMove(grip(0), { clientY: 135 })
    // Its middle is past the ones of the two rows that follow it.
    expect(shifts()).toEqual(['0px 110px', '0px -50px', '0px -50px', ''])
    expect(written('.ih-sort__rank')).toEqual(['3', '1', '2', '4'])
    expect(onReorder).not.toHaveBeenCalled()
    fireEvent.pointerUp(grip(0))
    expect(onReorder.mock.calls).toEqual([[['Types', 'Tests', 'Lint', 'Build']]])
    expect(shifts()).toEqual(['', '', '', ''])
  })

  test('it stays in the list, and going back to its place changes nothing', () => {
    const onReorder = vi.fn()
    show(<Steps onReorder={onReorder} />)
    fireEvent.pointerDown(grip(2), { button: 0, clientY: 125 })
    fireEvent.pointerMove(grip(2), { clientY: -900 })
    expect(shifts()).toEqual(['0px 50px', '0px 50px', '0px -100px', ''])
    fireEvent.pointerMove(grip(2), { clientY: 900 })
    expect(shifts()).toEqual(['', '', '0px 50px', '0px -50px'])
    fireEvent.pointerMove(grip(2), { clientY: 130 })
    fireEvent.pointerUp(grip(2))
    expect(onReorder).not.toHaveBeenCalled()
  })

  test.each<{ what: string; end: () => void }>([
    { what: 'the browser takes it back', end: () => fireEvent.pointerCancel(grip(0)) },
    {
      what: 'the list changes meanwhile',
      end: () => fireEvent.click(button('Move down, Lint')),
    },
  ])('when $what, it is let go', ({ end }) => {
    show(<Steps />)
    fireEvent.pointerDown(grip(0), { button: 0, clientY: 25 })
    fireEvent.pointerMove(grip(0), { clientY: 60 })
    end()
    expect(document.querySelector('.ih-sort--held')).toBeNull()
    expect(shifts()).toEqual(['', '', '', ''])
  })

  test('only the main button of the mouse takes it', () => {
    show(<Steps />)
    fireEvent.pointerDown(grip(0), { button: 2, clientY: 25 })
    expect(document.querySelector('.ih-sort--held')).toBeNull()
  })
})
