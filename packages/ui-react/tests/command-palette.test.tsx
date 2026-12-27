import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { describe, expect, onTestFinished, test, vi } from 'vitest'

import {
  Button,
  type CommandItem,
  CommandPalette,
  type CommandPaletteProps,
  Dialog,
  Field,
} from '../src/index'
import { show } from './show'

/* What a reader types, what they find, and where the focus goes. How it ranks is in `lib.test.ts`. */

const ITEMS: CommandItem[] = [
  { label: 'New ticket' },
  { label: 'shop', group: 'Projects', detail: '12 open tickets' },
  { label: 'Accounts', group: 'Settings', keywords: ['password'] },
  { label: 'Password', group: 'Settings', searchOnly: true, detail: 'Accounts' },
]
const palette = (props: Partial<CommandPaletteProps> = {}) => (
  <CommandPalette label="Search atlas" items={ITEMS} {...props} />
)

const button = () => screen.getByRole('button', { name: 'Search atlas' })
const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Search atlas' })
const isOpen = () => screen.queryByRole('dialog') !== null
const rows = () => screen.queryAllByRole('option').map((row) => row.textContent)
/** What Enter would choose. */
const current = () => {
  const id = field().getAttribute('aria-activedescendant')
  return id && document.getElementById(id)?.textContent
}
const pressKey = (keys = '{Control>}k{/Control}') => userEvent.keyboard(keys)

describe('opens and closes', () => {
  test('with its button and with Ctrl K, each time on an empty field', async () => {
    const onOpenChange = vi.fn()
    show(palette({ onOpenChange }))
    expect(isOpen()).toBe(false)

    await userEvent.click(button())
    expect(document.activeElement).toBe(field())
    await userEvent.keyboard('shop')
    await pressKey()
    expect(isOpen()).toBe(false)

    await pressKey()
    expect(field().value).toBe('')
    expect(onOpenChange.mock.calls).toEqual([[true], [false], [true]])
  })

  test('held by the app, when the app says so', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = show(palette({ open: false, onOpenChange }))
    await pressKey()
    expect(onOpenChange.mock.calls).toEqual([[true]])
    expect(isOpen()).toBe(false)
    rerender(palette({ open: true, onOpenChange }))
    expect(isOpen()).toBe(true)
  })

  test('with Escape, its button to close, or a click outside', async () => {
    show(palette())
    const closes = [
      () => fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true })),
      () => fireEvent.click(screen.getByRole('button', { name: 'Close' })),
      () => {
        fireEvent.pointerDown(screen.getByRole('dialog'))
        fireEvent.click(screen.getByRole('dialog'))
      },
    ]
    for (const close of closes) {
      fireEvent.click(button())
      expect(isOpen()).toBe(true)
      close()
      expect(isOpen()).toBe(false)
    }
  })

  test('not when a text is selected from the field to the outside', () => {
    show(palette({ open: true }))
    fireEvent.pointerDown(field())
    fireEvent.click(screen.getByRole('dialog'))
    expect(isOpen()).toBe(true)
  })

  test('tells the app once when the browser closes it by itself', async () => {
    const onOpenChange = vi.fn()
    show(palette({ open: true, onOpenChange }))
    // The strict mode of React has just closed it and opened it again.
    await act(() => new Promise((done) => setTimeout(done)))
    act(() => screen.getByRole<HTMLDialogElement>('dialog').close())
    await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[false]]))
  })
})

describe('its key', () => {
  test('is shown on the button, and told to screen readers', () => {
    show(palette())
    expect(button().textContent).toBe('Search atlasCtrl K')
    expect(button().getAttribute('aria-keyshortcuts')).toBe('Control+K')
  })

  test('is Cmd K on a Mac, where Ctrl K cuts a line', async () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    onTestFinished(() => platform.mockRestore())
    show(palette())
    expect(button().textContent).toBe('Search atlas\u2318 K')
    await pressKey()
    expect(isOpen()).toBe(false)
    await pressKey('{Meta>}k{/Meta}')
    expect(isOpen()).toBe(true)
  })

  test.each([
    ['k alone', { key: 'k' }],
    ['Ctrl Shift K', { key: 'K', ctrlKey: true, shiftKey: true }],
    ['Ctrl Alt K', { key: 'k', ctrlKey: true, altKey: true }],
    ['Ctrl J', { key: 'j', ctrlKey: true }],
  ])('%s is left to the page', (_, key) => {
    show(palette())
    expect(fireEvent.keyDown(document.body, key)).toBe(true)
    expect(isOpen()).toBe(false)
  })

  test('takes the one of the browser, and does not blink while it is held down', () => {
    show(palette())
    const key = { key: 'k', ctrlKey: true }
    expect(fireEvent.keyDown(document.body, key)).toBe(false)
    expect(fireEvent.keyDown(document.body, { ...key, repeat: true })).toBe(false)
    expect(isOpen()).toBe(true)
  })

  test('is left to an editor that already uses it', () => {
    show(
      <>
        <textarea aria-label="Text" onKeyDown={(e) => e.preventDefault()} />
        {palette()}
      </>,
    )
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Text' }), { key: 'k', ctrlKey: true })
    expect(isOpen()).toBe(false)
  })

  test('waits for the answer to a Dialog', () => {
    show(
      <>
        {palette()}
        <Dialog open onClose={() => {}} title="Delete shop?" actions={<Button>Keep</Button>} />
      </>,
    )
    const keep = screen.getByRole('button', { name: 'Keep' })
    expect(fireEvent.keyDown(keep, { key: 'k', ctrlKey: true })).toBe(true)
    expect(isOpen()).toBe(false)
  })

  test('opens a single one, when there are two', async () => {
    show(
      <>
        {palette()}
        {palette({ label: 'Search shop' })}
      </>,
    )
    await pressKey()
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
  })
})

describe('the list', () => {
  test('starts with everything but what is only found by typing, under its groups', () => {
    show(palette({ open: true }))
    expect(rows()).toEqual(['New ticket', 'shop12 open tickets', 'Accounts'])
    expect(screen.getByRole('group', { name: 'Projects' }).textContent).toBe(
      'Projectsshop12 open tickets',
    )
  })

  test('follows what is typed, and the best answer is ready for Enter', async () => {
    const onSelect = vi.fn()
    const items = ITEMS.map((item) => ({ ...item, onSelect: () => onSelect(item.label) }))
    show(palette({ items }))
    await pressKey()
    expect(current()).toBeNull()

    await userEvent.keyboard('pass')
    await waitFor(() => expect(current()).toBe('PasswordAccounts'))
    expect(rows()).toEqual(['PasswordAccounts', 'Accounts'])
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(current()).toBe('Accounts'))
    expect(document.activeElement).toBe(field())

    await userEvent.keyboard('{Enter}')
    expect(onSelect.mock.calls).toEqual([['Accounts']])
    expect(isOpen()).toBe(false)
  })

  test('has an answer ready even when a letter changes nothing', async () => {
    show(palette({ open: true, items: ['Add', 'Undo', 'Delete'].map((label) => ({ label })) }))
    await userEvent.type(field(), 'd')
    await waitFor(() => expect(current()).toBe('Delete'))
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(current()).toBe('Add'))
  })

  test.each([
    ['erased', () => userEvent.keyboard('shopp{Backspace}{Enter}')],
    ['pasted', async () => (await userEvent.paste('shop'), await userEvent.keyboard('{Enter}'))],
  ])('Enter chooses the first answer to a text that was %s', async (_, type) => {
    const onSelect = vi.fn()
    show(palette({ items: [{ label: 'shop', onSelect }] }))
    await userEvent.click(button())
    await type()
    expect(onSelect).toHaveBeenCalledOnce()
    expect(isOpen()).toBe(false)
  })

  test('Enter chooses nothing on an empty field', async () => {
    show(palette())
    await userEvent.click(button())
    await userEvent.keyboard('{Enter}')
    expect(isOpen()).toBe(true)
  })

  // In French: what an earlier test had said in English stays in the page for a while.
  test('says when it finds nothing, once', async () => {
    const words = 'Aucun r\u00E9sultat'
    show(palette({ open: true }), 'fr-FR')
    await userEvent.type(field(), 'zzz')
    expect(rows()).toEqual([words])
    await waitFor(() => {
      const said = [...document.querySelectorAll('[aria-live=polite] > *')]
      expect(said.filter((line) => line.textContent === words)).toHaveLength(1)
    })
  })

  test('stops at 50, and says how many are left', async () => {
    const items = Array.from({ length: 1062 }, (_, i) => ({ label: `Page ${i + 1}` }))
    show(palette({ open: true, items }))
    expect(rows()).toHaveLength(50)
    expect(screen.getByText('1,012 more, keep typing')).toBeTruthy()
    await userEvent.type(field(), '1062')
    expect(rows()).toEqual(['Page 1062'])
    expect(screen.queryByText(/keep typing/)).toBeNull()
  })

  test('takes two items with the same name', async () => {
    const chosen = vi.fn()
    const items = ['Button', 'Link'].map((detail) => ({
      label: 'Props',
      detail,
      onSelect: () => chosen(detail),
    }))
    show(palette({ open: true, items }))
    await userEvent.click(screen.getAllByRole('option')[1]!)
    expect(chosen.mock.calls).toEqual([['Link']])
  })

  test('without an item, it opens all the same', () => {
    show(palette({ open: true, items: [] }))
    expect(rows()).toEqual(['No result'])
  })
})

describe('when the app searches', () => {
  test('it is given each text, an empty one first, and its answer is shown as it is', async () => {
    const onSearch = vi.fn()
    show(palette({ onSearch, items: [{ label: 'b', searchOnly: true }, { label: 'a' }] }))
    expect(onSearch).not.toHaveBeenCalled()
    await userEvent.click(button())
    await userEvent.keyboard('zz')
    // The strict mode of React plays the first one twice.
    const texts = onSearch.mock.calls.map(([text]) => text as string)
    expect([...new Set(texts)]).toEqual(['', 'z', 'zz'])
    expect(rows()).toEqual(['b', 'a'])
  })

  test('nothing is found only once it has answered', () => {
    const { rerender } = show(palette({ open: true, items: [], onSearch: () => {}, busy: true }))
    expect(rows()).toEqual(['Searching'])
    rerender(palette({ open: true, items: [], onSearch: () => {} }))
    expect(rows()).toEqual(['No result'])
  })
})

const link = () => screen.getByRole<HTMLAnchorElement>('option', { name: 'Install' })
const click = (init: MouseEventInit = {}) => {
  fireEvent.pointerDown(link(), init)
  fireEvent.click(link(), init)
}

describe('a page', () => {
  const pages: CommandItem[] = [{ label: 'Install', href: '#install' }]
  test('is a link, and closes the palette', () => {
    show(palette({ items: pages }))
    fireEvent.click(button())
    expect(link().getAttribute('href')).toBe('#install')
    click()
    expect(isOpen()).toBe(false)
  })

  test('in a new tab, it leaves the palette open, and the focus in the field', async () => {
    show(palette({ items: pages }))
    fireEvent.click(button())
    click({ ctrlKey: true })
    expect(isOpen()).toBe(true)
    await waitFor(() => expect(document.activeElement).toBe(field()))
  })
})

/** An action that asks before it does something. */
function Asking() {
  const [asked, ask] = React.useState(false)
  const close = () => ask(false)
  return (
    <>
      {palette({ items: [{ label: 'Delete shop', onSelect: () => ask(true) }] })}
      <Dialog
        open={asked}
        onClose={close}
        title="Delete shop?"
        actions={<Button onClick={close}>Keep</Button>}
      />
    </>
  )
}

describe('the focus', () => {
  test('goes back to where it was, not to the button', async () => {
    show(
      <>
        {palette()}
        <Field label="Name" />
      </>,
    )
    const name = screen.getByRole('textbox', { name: 'Name' })
    await userEvent.click(name)
    await pressKey()
    expect(document.activeElement).toBe(field())
    await pressKey()
    expect(document.activeElement).toBe(name)
  })

  test('goes to the Dialog that an action opens, then back to the button', async () => {
    show(<Asking />)
    await userEvent.click(button())
    await userEvent.keyboard('delete')
    await waitFor(() => expect(current()).toBe('Delete shop'))
    await userEvent.keyboard('{Enter}')
    const keep = screen.getByRole('button', { name: 'Keep' })
    expect(document.activeElement).toBe(keep)
    await userEvent.click(keep)
    await waitFor(() => expect(document.activeElement).toBe(button()))
  })
})
