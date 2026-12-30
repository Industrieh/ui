import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  Button,
  Combobox,
  DateField,
  Dialog,
  Field,
  Progress,
  RadioGroup,
  Segmented,
  Select,
  Switch,
} from '../src/index'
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

/** A short form above the page, with this in it. */
const inDialog = (fields: React.ReactNode, onSubmit: (values: FormData) => void = () => {}) => (
  <Dialog
    open
    onClose={() => {}}
    onSubmit={onSubmit}
    title="Add a site"
    actions={
      <>
        <Button>Cancel</Button>
        <Button type="submit">Add</Button>
      </>
    }
  >
    {fields}
  </Dialog>
)

describe('a form in a Dialog', () => {
  test('is a dialog, not a question that is read as a whole', () => {
    show(inDialog(<Field label="Name" />))
    const dialog = screen.getByRole('dialog', { name: 'Add a site' })
    expect(dialog.hasAttribute('aria-describedby')).toBe(false)
  })

  test.each<{ first: string; fields: React.ReactNode; has: () => Element }>([
    {
      first: 'its first field',
      fields: (
        <>
          <input type="hidden" name="id" />
          <Field label="Off" disabled />
          <Field label="Name" />
        </>
      ),
      has: () => screen.getByRole('textbox', { name: 'Name' }),
    },
    {
      first: 'a Select that comes first',
      fields: <Select label="Plan" options={['Small']} />,
      has: () => screen.getByRole('button', { name: /Plan/ }),
    },
    {
      first: 'the button that changes nothing, without a field',
      fields: 'Every ticket goes with it.',
      has: () => button('Cancel'),
    },
  ])('gives the focus to $first', ({ fields, has }) => {
    show(inDialog(fields))
    expect(document.activeElement).toBe(has())
  })

  test('does not open the list of the Combobox that gets the focus', async () => {
    show(inDialog(<Combobox label="Region" options={['Paris']} />))
    expect(document.activeElement).toBe(screen.getByRole('combobox'))
    // It would open one frame later.
    await act(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))))
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  test('is sent with Enter, and not when a choice is made with it', async () => {
    const onSubmit = vi.fn((values: FormData) => Object.fromEntries(values))
    const fields = (
      <>
        <Combobox label="Region" name="region" options={['Paris', 'Oslo']} />
        <Field label="Name" name="name" />
      </>
    )
    show(inDialog(fields, onSubmit))
    const user = userEvent.setup()
    await user.keyboard('os{ArrowDown}{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('shop{Enter}')
    expect(onSubmit.mock.results.map(({ value }) => value)).toEqual([
      { region: 'Oslo', name: 'shop' },
    ])
  })
})

describe('why a control is off', () => {
  test.each<{ name: string; draw: React.ReactNode; is: () => Element }>([
    {
      name: 'Segmented',
      draw: (
        <Segmented
          label="Phase"
          disabled="Only in a battle"
          options={[{ value: 'a', label: 'Shooting' }]}
        />
      ),
      is: () => screen.getByRole('group', { name: 'Phase' }),
    },
    {
      name: 'Switch',
      draw: <Switch disabled="Only in a battle">Charged</Switch>,
      is: () => screen.getByRole('switch', { name: 'Charged' }),
    },
    {
      name: 'Switch without its text',
      draw: (
        <Switch bare disabled="Only in a battle">
          Charged
        </Switch>
      ),
      is: () => screen.getByRole('switch', { name: 'Charged' }),
    },
  ])('$name: is written, and read with it', ({ draw, is }) => {
    show(draw)
    expect(screen.getByText('Only in a battle')).toBeTruthy()
    const id = is().getAttribute('aria-describedby')!
    expect(document.getElementById(id)?.textContent).toBe('Only in a battle')
  })
})

test('Progress: without a known end, it has no value, and says what is going on as it appears', async () => {
  const { rerender } = show(<Button>Count</Button>)
  rerender(<Progress busy label="Counting" />)
  const bar = screen.getByRole('progressbar', { name: 'Counting' })
  expect(bar.hasAttribute('aria-valuenow')).toBe(false)
  await waitFor(() =>
    expect(document.querySelector('body > .ih-hidden[aria-live=polite]')?.textContent).toBe(
      'Counting',
    ),
  )
  // The text next to it already says it.
  rerender(<Progress busy label="" />)
  expect(screen.queryByRole('progressbar')).toBeNull()
})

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
