import { act, fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Button, Combobox, DateField, RadioGroup } from '../src/index'
import { show } from './show'

/*
 * What a field says when something is wrong, and whether its form leaves. The browser refuses to send
 * a form when a field says that it is not valid, and shows nothing here: the field has to say why.
 */

const button = (name: string) => screen.getByRole('button', { name })
/** What a field says below itself. */
const note = () => document.querySelector('.ih-field__note')?.textContent

/** A day that the app checks itself, each time its form is sent. */
function CheckedByTheApp() {
  const [day, setDay] = React.useState<string | null>('2026-03-10')
  const [error, setError] = React.useState<string>()
  const send = (e: React.SyntheticEvent) => {
    e.preventDefault()
    setError(day! < '2026-03-03' ? 'Too early.' : undefined)
  }
  return (
    <form noValidate onSubmit={send}>
      <DateField label="Day" value={day} onChange={setDay} min="2026-03-03" error={error} />
      <Button type="submit">Release</Button>
    </form>
  )
}

/** What the form of the page would send. */
const sent = () => Object.fromEntries(new FormData(document.querySelector('form')!))

describe('a form', () => {
  test('RadioGroup: sends its choice under its name, and nothing without one', () => {
    const options = ['Small', 'Large'].map((label) => ({ value: label, label }))
    show(
      <form>
        <RadioGroup label="Machine" name="machine" options={options} />
        <RadioGroup label="Spare" options={options} defaultValue="Small" />
      </form>,
    )
    expect(sent()).toEqual({})
    fireEvent.click(screen.getAllByRole('radio', { name: 'Large' })[0]!)
    expect(sent()).toEqual({ machine: 'Large' })
    // The other group is on its own.
    const on = screen.getAllByRole<HTMLInputElement>('radio').map((radio) => radio.checked)
    expect(on).toEqual([false, true, true, false])
  })

  // React does it after each `action`: the browser puts back what was there at first.
  test('RadioGroup: what shows is still what is sent once the form was emptied', () => {
    const options = ['Small', 'Large'].map((label) => ({ value: label, label }))
    show(
      <form>
        <RadioGroup label="Machine" name="machine" options={options} defaultValue="Small" />
      </form>,
    )
    fireEvent.click(screen.getByRole('radio', { name: 'Large' }))
    act(() => document.querySelector('form')!.reset())
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Large' }).checked).toBe(true)
    expect(sent()).toEqual({ machine: 'Large' })
  })

  test('is sent again after an error of the app, with a Combobox and a DateField', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    function Release() {
      const [error, setError] = React.useState<string>()
      const send = (e: React.SyntheticEvent) => {
        e.preventDefault()
        onSubmit()
        setError('Say it, to release it.')
      }
      return (
        <form onSubmit={send}>
          <Combobox label="Branch" options={['main']} name="branch" error={error} />
          <DateField label="Day" name="day" error={error} />
          <Button type="submit">Release</Button>
        </form>
      )
    }
    show(<Release />)
    await user.click(button('Release'))
    expect(screen.getAllByText('Say it, to release it.')).toHaveLength(2)
    await user.click(button('Release'))
    expect(onSubmit).toHaveBeenCalledTimes(2)
  })

  test.each([
    ['en-GB', 'Choose a day from 3 March 2026', 'Choose a day up to 20 March 2026'],
    ['en-US', 'Choose a day from March 3, 2026', 'Choose a day up to March 20, 2026'],
    ['fr-FR', /^Choisir un jour .+ 3 mars 2026$/, "Choisir un jour jusqu'au 20 mars 2026"],
  ])('DateField, %s: a day out of its limits is said', async (locale, from, upTo) => {
    const onSubmit = vi.fn((e: React.SyntheticEvent) => e.preventDefault())
    const release = (error?: string) => (
      <form onSubmit={onSubmit}>
        <DateField
          label="Day"
          hint="Not a Friday."
          defaultValue="2026-03-10"
          min="2026-03-03"
          max="2026-03-20"
          error={error}
        />
        <Button type="submit">Release</Button>
      </form>
    )
    const { rerender } = show(release(), locale)
    const field = screen.getByRole('group')
    const day = within(field).getByText('10')
    const change = (key: string) => {
      act(() => day.focus())
      fireEvent.keyDown(day, { key })
    }

    // Not while typing: "1" may be the start of "15".
    change('Home')
    expect(note()).toBe('Not a Friday.')
    act(() => day.blur())
    expect(note()).toMatch(from)
    // Good again, it says so at once.
    change('PageUp')
    expect(note()).toBe('Not a Friday.')

    // A form does not leave with it, and says why.
    change('End')
    fireEvent.click(button('Release'))
    expect(note()).toBe(upTo)
    expect(day.getAttribute('aria-invalid')).toBe('true')
    expect(onSubmit).not.toHaveBeenCalled()

    // The app has the last word.
    rerender(release('Closed that day.'))
    expect(note()).toBe('Closed that day.')
    fireEvent.click(button('Release'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('DateField: a day of the app that is out of its limits is said once the form is sent', () => {
    show(
      <form>
        <DateField label="Day" value="2026-03-01" min="2026-03-03" />
        <Button type="submit">Release</Button>
      </form>,
    )
    expect(note()).toBeUndefined()
    fireEvent.click(button('Release'))
    expect(note()).toBe('Choose a day from 3 March 2026')
  })

  test('DateField: a day put right is not invalid any more, when the app checks its form', () => {
    show(<CheckedByTheApp />)
    const day = within(screen.getByRole('group')).getByText('10')
    const send = (key: string) => {
      act(() => day.focus())
      fireEvent.keyDown(day, { key })
      act(() => day.blur())
      fireEvent.click(button('Release'))
      return [note(), day.getAttribute('aria-invalid')]
    }
    expect(send('Home')).toEqual(['Too early.', 'true'])
    expect(send('PageUp')).toEqual([undefined, null])
  })
})
