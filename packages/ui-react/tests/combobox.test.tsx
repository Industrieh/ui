import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Combobox } from '../src/index'
import { show } from './show'

const REGIONS = [
  { value: 'oslo', label: 'Oslo', group: 'Europe' },
  { value: 'paris', label: 'Paris', group: 'Europe' },
  { value: 'osaka', label: 'Osaka', group: 'Asia' },
]

// React Aria copies the groups that it filters, and React reads both: see `tools.ts`.
test('Combobox: a list in groups goes from every choice to some of them, and back', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  show(<Combobox label="Region" options={REGIONS} onChange={onChange} />)
  const field = screen.getByRole<HTMLInputElement>('combobox')
  await user.click(field)
  expect(await screen.findAllByRole('option')).toHaveLength(3)
  await user.type(field, 'osa')
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Osaka'])
  await user.keyboard('{ArrowDown}{Enter}')
  expect(onChange.mock.calls).toEqual([['osaka']])
  await user.click(screen.getByRole('button', { name: /Show all/ }))
  expect(await screen.findAllByRole('option')).toHaveLength(3)
  await user.keyboard('{Escape}')
  expect(field.value).toBe('Osaka')
})
