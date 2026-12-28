import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { createPortal } from 'react-dom'
import { describe, expect, onTestFinished, test, vi } from 'vitest'

import { Launch, WindowBar } from '../src/desktop'
import {
  Accordion,
  ActionBar,
  Board,
  Button,
  Combobox,
  DateField,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Menu,
  Notice,
  SaveBar,
  ScreenBar,
  Select,
  Tabs,
  Toast,
  Tooltip,
  UiProvider,
} from '../src/index'
import { announce } from '../src/lib/announce'
import { show } from './show'

/*
 * What takes the focus when the element that has it leaves the page. Lost, no key answers any more,
 * and a screen reader loses its place.
 */

/** For what the app does nothing with. */
const no = () => {}
const button = (name: string | RegExp) => screen.getByRole('button', { name })
/** What has the focus. `body` when it is lost. */
const focused = () => {
  const element = document.activeElement!
  if (element === document.body) return 'body'
  return element.getAttribute('aria-label') ?? element.textContent
}
/** Presses a button with the keyboard. */
const press = async (name: string | RegExp) => {
  act(() => button(name).focus())
  await userEvent.keyboard('{Enter}')
}

/** For what the browser fires, and not for what is sent by hand. */
const hush = (e: Event) => {
  if (e.isTrusted) e.stopImmediatePropagation()
}
/**
 * The reader goes to another window: what takes the focus in this one meanwhile fires no event. Gives
 * what brings them back.
 */
const goAway = () => {
  const away = new AbortController()
  const hasFocus = vi.spyOn(document, 'hasFocus').mockReturnValue(false)
  for (const type of ['focus', 'focusin', 'blur', 'focusout'])
    window.addEventListener(type, hush, { capture: true, signal: away.signal })
  const comeBack = () => {
    away.abort()
    hasFocus.mockRestore()
  }
  onTestFinished(comeBack)
  return () => {
    comeBack()
    fireEvent.focusIn(document.activeElement!)
  }
}

const COLUMNS = [
  { id: 'todo', label: 'To do' },
  { id: 'done', label: 'Done' },
]
const columnOf = (card: string) =>
  COLUMNS.find(({ label }) => within(screen.getByRole('group', { name: label })).queryByText(card))
    ?.label

/** `above`: what a click opens. It is given what closes it. */
function Opens({
  from,
  above,
}: {
  from: (open: () => void) => React.ReactNode
  above: (open: boolean, close: () => void) => React.ReactNode
}) {
  const [open, set] = React.useState(false)
  return (
    <>
      <Field label="First of the page" />
      {from(() => set(true))}
      {above(open, () => set(false))}
    </>
  )
}
const question = (open: boolean, close: () => void) => (
  <Dialog open={open} onClose={close} title="Sure?" actions={<Button onClick={close}>No</Button>} />
)
const details = (open: boolean, close: () => void) => (
  <Drawer open={open} onClose={close} title="Ticket 44">
    <Button onClick={close}>No</Button>
  </Drawer>
)
/** A ticket with a field, above the page or in it. */
const commented = (drawer: { open: boolean; inline?: boolean }) => (
  <>
    <Button>Ticket 44</Button>
    <Drawer {...drawer} onClose={no} title="Ticket 44">
      <Field label="Comment" />
    </Drawer>
  </>
)
/** Paid in the page of a bank. */
const paid = (open: boolean) => (
  <>
    <Button>Pay</Button>
    <Drawer open={open} onClose={no} title="Pay">
      <iframe title="The bank" sandbox="" />
    </Drawer>
  </>
)
/** A ticket, with a message inside while it is late. */
const warned = (open: boolean, late: boolean) => (
  <>
    <Button>Ticket 44</Button>
    <Drawer open={open} onClose={no} title="Ticket 44">
      {late && <Notice title="Too late" action={<Button>Skip</Button>} />}
    </Drawer>
  </>
)
/** The same one. Its message asks a question. */
const asked = (open: boolean, asks: boolean, late = true) => (
  <>
    {warned(open, late)}
    {question(asks, no)}
  </>
)
const saved = (open: boolean, close: () => void) =>
  open && (
    <Toast onClose={close} action={{ label: 'No', onSelect: close }}>
      Saved
    </Toast>
  )

/** Chooses an item of a menu, and waits for its list to be gone. */
const choose = async (menu: string, item: string) => {
  await press(menu)
  await userEvent.click(await screen.findByRole('menuitem', { name: item }))
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
}
const more = (item: string, onSelect: () => void) => (
  <Menu label="More" items={[{ label: item, onSelect }]} />
)
/**
 * Drawn in `<body>` itself, as an app made with Next.js can do. The list of the menu opens next to the
 * dialog, and React Aria makes all that is around the list `inert`.
 */
const besideMenu = (open: boolean) => (
  <>
    {more('Rename', no)}
    {createPortal(question(open, no), document.body)}
  </>
)
const besideField = (open: boolean) => (
  <>
    <Combobox label="Branch" options={['main']} />
    {question(open, no)}
  </>
)
/** Its list is gone after it: the focus comes back once React listens again. */
const menuInDrawer = (open: boolean, close: () => void) => (
  <Drawer open={open} onClose={close} title="Ticket 45">
    {more('No', close)}
  </Drawer>
)

/** A ticket, its details, and the question they ask. Its answer closes both. */
function Ticket() {
  const [step, go] = React.useState<'page' | 'details' | 'question'>('page')
  return (
    <>
      <Button onClick={() => go('details')}>Ticket 44</Button>
      <Drawer open={step !== 'page'} onClose={() => go('page')} title="Ticket 44">
        <Button onClick={() => go('question')}>Close it</Button>
      </Drawer>
      <Dialog
        open={step === 'question'}
        onClose={() => go('details')}
        title="Close ticket 44?"
        actions={<Button onClick={() => go('page')}>Yes</Button>}
      />
    </>
  )
}
/** A message that asks before it does something. The answer takes both off. */
function Rebase() {
  const [step, go] = React.useState<'message' | 'question' | 'done'>('message')
  return (
    <>
      <Field label="Name" />
      {step !== 'done' && (
        <Notice
          title="1 branch is behind."
          action={<Button onClick={() => go('question')}>Rebase</Button>}
        />
      )}
      <Dialog
        open={step === 'question'}
        onClose={() => go('message')}
        title="Rebase it?"
        actions={<Button onClick={() => go('done')}>Yes</Button>}
      />
    </>
  )
}
/** Both open at the same time, in any order. */
const drawerAndToast = (drawer: boolean, toast: boolean) => (
  <>
    <Button>Ticket 44</Button>
    <Drawer open={drawer} onClose={() => {}} title="Ticket 44">
      <Button>Save</Button>
    </Drawer>
    {toast && (
      <Toast onClose={() => {}} action={{ label: 'Undo', onSelect: () => {} }}>
        Saved
      </Toast>
    )}
  </>
)

/** A row that leaves with a choice in its own menu, or in its own field. */
function RowWithMenu() {
  const [done, set] = React.useState(false)
  return !done && more('Done', () => set(true))
}
function RowWithSelect() {
  const [done, set] = React.useState(false)
  return !done && <Select label="Status" options={['To do', 'Done']} onChange={() => set(true)} />
}
function RowWithDate() {
  const [done, set] = React.useState(false)
  return !done && <DateField label="End" defaultValue="2026-12-15" onChange={() => set(true)} />
}

/** A field that leaves once it is filled. */
const townToFill = (shown: boolean) => (
  <>
    {shown && <Combobox label="Town" options={['Lyon', 'Paris']} />}
    <Button>Next</Button>
  </>
)

/** What the app puts its own content in. */
const HOLDERS: {
  what: string
  role: string
  holds: (open: boolean, content: React.ReactNode) => React.ReactNode
}[] = [
  {
    what: 'Dialog',
    role: 'alertdialog',
    holds: (open, content) => (
      <Dialog open={open} onClose={no} title="Comments" actions={null}>
        {content}
      </Dialog>
    ),
  },
  {
    what: 'Drawer',
    role: 'complementary',
    holds: (open, content) => (
      <Drawer open={open} onClose={no} title="Comments">
        {content}
      </Drawer>
    ),
  },
]

describe('what opens above the page gives the focus back', () => {
  test.each([
    { what: 'Dialog', above: question },
    { what: 'Drawer', above: details },
    {
      what: 'Dialog that the app stops rendering',
      above: (open, close) => open && question(true, close),
    },
  ] satisfies { what: string; above: React.ComponentProps<typeof Opens>['above'] }[])(
    '$what: to the button of the menu it was opened from, whose row is gone',
    async ({ above }) => {
      const user = userEvent.setup()
      show(
        <Opens
          from={(open) => <Menu label="Actions" items={[{ label: 'Delete', onSelect: open }]} />}
          above={above}
        />,
      )
      await press('Actions')
      await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
      expect(focused()).not.toBe('body')
      await press('No')
      expect(focused()).toBe('Actions')
    },
  )

  test('Dialog: to the field, when it was opened by a choice in its list or in its calendar', async () => {
    const user = userEvent.setup()
    show(
      <Opens
        from={(open) => (
          <>
            <Select label="Status" options={['To do', 'Done']} onChange={open} />
            <DateField label="End" defaultValue="2026-12-15" onChange={open} />
          </>
        )}
        above={question}
      />,
    )
    await user.click(button(/Status/))
    await user.click(await screen.findByRole('option', { name: 'Done' }))
    await press('No')
    expect(focused()).toBe('Done')
    await user.click(button(/Open the calendar/))
    await user.click(await screen.findByRole('button', { name: /20 December 2026/ }))
    await press('No')
    expect(focused()).toBe('Open the calendar')
  })

  // By a choice in it, or by the app, like a session that ends.
  test('Dialog: next to the list of a menu, it can be used, and gives the focus to its button', async () => {
    const { rerender } = show(besideMenu(false))
    await press('More')
    expect(focused()).toBe('Rename')
    rerender(besideMenu(true))
    expect(focused()).toBe('No')
    expect(screen.getByRole('alertdialog').closest('[inert]')).toBeNull()
    rerender(besideMenu(false))
    expect(focused()).toBe('More')
  })

  test('Dialog: next to the list of a Combobox, it can be read as soon as it takes the focus', async () => {
    const { rerender } = show(besideField(false))
    act(() => screen.getByRole('combobox').focus())
    await screen.findByRole('listbox')
    const dialog = document.querySelector('dialog')!
    expect(dialog.ariaHidden).toBe('true')
    const hidden = vi.fn()
    dialog.addEventListener('focusin', () => hidden(dialog.ariaHidden))
    rerender(besideField(true))
    expect(hidden).toHaveBeenCalled()
    expect(hidden).not.toHaveBeenCalledWith('true')
  })

  test('Dialog: next to the list of a menu, once something was said in it', async () => {
    const { rerender } = show(besideMenu(true))
    announce('Saved')
    rerender(besideMenu(false))
    await press('More')
    rerender(besideMenu(true))
    expect(focused()).toBe('No')
  })

  test('Dialog: a click on its text takes the focus from its buttons, and nobody left', async () => {
    show(<Opens from={(open) => <Button onClick={open}>Delete</Button>} above={question} />)
    await press('Delete')
    act(() => button('No').blur())
    fireEvent(screen.getByRole('alertdialog'), new Event('cancel', { cancelable: true }))
    expect(focused()).toBe('Delete')
  })

  test('Dialog: opened again while nothing has it, not to what opened it the first time', async () => {
    show(
      <Opens
        from={(open) => (
          <>
            <Button onClick={open}>Delete</Button>
            <Button onClick={open}>Empty the trash</Button>
          </>
        )}
        above={question}
      />,
    )
    await press('Delete')
    await press('No')
    expect(focused()).toBe('Delete')
    act(() => button('Delete').blur())
    // Without the focus: in Safari, a click does not give it to a button.
    fireEvent.click(button('Empty the trash'))
    await press('No')
    // A browser takes it out of what is closed. jsdom leaves it there.
    expect(focused()).not.toBe('Delete')
  })

  test('a Dialog and the Drawer it was opened from close together: to what opened the drawer', async () => {
    show(<Ticket />)
    await press('Ticket 44')
    await press('Close it')
    await press('Yes')
    expect(focused()).toBe('Ticket 44')
  })

  test('Dialog: what opened it leaves with it: to what had it just before, not to the page', async () => {
    show(
      <Opens
        from={(open) => <Button onClick={open}>Ticket 44</Button>}
        above={(open, close) => (
          <Drawer open={open} onClose={close} title="Ticket 44">
            <Rebase />
          </Drawer>
        )}
      />,
    )
    await press('Ticket 44')
    const field = screen.getByRole('textbox', { name: 'Name' })
    act(() => field.focus())
    await press('Rebase')
    await press('Yes')
    expect(document.activeElement).toBe(field)
  })

  test('Drawer: the app gives it elsewhere, to a field that hears of it once', async () => {
    const onFocus = vi.fn()
    function Search() {
      const [open, set] = React.useState(true)
      const field = React.useRef<HTMLInputElement>(null)
      React.useLayoutEffect(() => {
        if (!open) field.current?.focus()
      }, [open])
      return (
        <>
          <Button>Ticket 44</Button>
          <Field ref={field} label="Search" onFocus={onFocus} />
          {details(open, () => set(false))}
        </>
      )
    }
    show(<Search />)
    act(() => button('Ticket 44').focus())
    await press('No')
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search' }))
    expect(onFocus).toHaveBeenCalledOnce()
  })

  test.each([
    { what: 'Dialog', above: question },
    { what: 'Toast', above: saved },
    { what: 'Drawer left from its menu', above: menuInDrawer, leave: () => choose('More', 'No') },
  ])('$what: the drawer behind it knows that it has it again', async ({ above, leave }) => {
    show(
      <Opens
        from={(open) => (
          <Opens
            from={(openDrawer) => <Button onClick={openDrawer}>Ticket 44</Button>}
            above={(shown, close) => (
              <Drawer open={shown} onClose={close} title="Ticket 44">
                <Button onClick={open}>Save</Button>
              </Drawer>
            )}
          />
        )}
        above={above}
      />,
    )
    await press('Ticket 44')
    await press('Save')
    await (leave ? leave() : press('No'))
    expect(focused()).toBe('Save')
    await userEvent.keyboard('{Escape}')
    expect(focused()).toBe('Ticket 44')
  })

  // The app hears of a focus that the reader gives, not of the one that comes back.
  test.each([
    { what: 'Dialog', above: question },
    { what: 'Drawer', above: details },
    { what: 'Toast', above: saved },
    { what: 'Drawer left from its menu', above: menuInDrawer, leave: () => choose('More', 'No') },
  ])(
    '$what: opened by the focus of a field, it does not open again once it closes',
    async ({ above, leave = () => press('No') }) => {
      const onFocus = vi.fn()
      show(
        <Opens
          from={(open) => (
            <Field
              label="Ticket"
              onFocus={() => {
                onFocus()
                open()
              }}
            />
          )}
          above={above}
        />,
      )
      const field = screen.getByRole('textbox', { name: 'Ticket' })
      act(() => field.focus())
      await leave()
      expect(document.activeElement).toBe(field)
      expect(onFocus).toHaveBeenCalledOnce()
    },
  )

  test.each([
    { what: 'Drawer', above: details },
    { what: 'Toast', above: saved },
  ])('$what: the page does not move as it opens, nor as the focus comes back', ({ above }) => {
    const page = (open: boolean) => (
      <>
        <Button>Ticket 44</Button>
        {above(open, no)}
      </>
    )
    const { rerender } = show(page(false))
    act(() => button('Ticket 44').focus())
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    rerender(page(true))
    act(() => button('No').focus())
    rerender(page(false))
    expect(focused()).toBe('Ticket 44')
    const moves = focus.mock.calls.filter(([options]) => !options?.preventScroll)
    focus.mockRestore()
    // The one of this test.
    expect(moves).toHaveLength(1)
  })

  test.each([
    { what: 'Dialog', above: question },
    { what: 'Drawer', above: details },
  ])('$what: it opens while the reader is in another window', ({ above }) => {
    const page = (loading: boolean, open: boolean) => (
      <>
        <Button>Files</Button>
        {loading && <Notice title="1 file to load." action={<Button>Load</Button>} />}
        {above(open, no)}
      </>
    )
    // It closes once they are back, then before.
    for (const late of [false, true]) {
      const { rerender, unmount } = show(page(true, false))
      act(() => button('Files').focus())
      act(() => button('Load').focus())
      const comeBack = goAway()
      rerender(page(true, true))
      // The browser would give the focus back to the button, but it is gone.
      rerender(page(false, true))
      if (!late) comeBack()
      rerender(page(false, false))
      expect(focused()).toBe('Files')
      if (late) comeBack()
      unmount()
    }
  })

  test('Drawer: the page of someone else that it holds, in a frame, has the focus', () => {
    const { rerender } = show(paid(false))
    act(() => button('Pay').focus())
    rerender(paid(true))
    act(() => screen.getByTitle('The bank').focus())
    rerender(paid(false))
    expect(focused()).toBe('Pay')
  })

  // The page behind would take the reader out of it.
  describe.each(HOLDERS)('$what: still open, it takes it', ({ role, holds }) => {
    const comments = () => screen.getByRole(role, { name: 'Comments' })
    const deletes = <Button>Delete it</Button>
    const page = (step: 'page' | 'comments' | 'question' | 'deleted', inRow = false) => {
      const items = step === 'deleted' ? [] : [{ id: 'a', title: 'Late', content: deletes }]
      const row = <Accordion defaultValue="a" items={items} />
      return (
        <>
          <Button>Ticket 44</Button>
          {holds(step !== 'page', inRow ? row : step !== 'deleted' && deletes)}
          {question(step === 'question', no)}
        </>
      )
    }

    test.each([
      { who: 'the reader', opener: 'Ticket 44' },
      { who: 'the page, as it loads', opener: null },
      // Nothing is left to take it in the list.
      { who: 'the reader, in the last row of a list', opener: 'Ticket 44', inRow: true },
    ])('from a question that took off its button. Opened by $who', ({ opener, inRow }) => {
      const { rerender } = show(page('page', inRow))
      if (opener) act(() => button(opener).focus())
      rerender(page('comments', inRow))
      act(() => button('Delete it').focus())
      rerender(page('question', inRow))
      expect(focused()).toBe('No')
      rerender(page('deleted', inRow))
      expect(document.activeElement).toBe(comments())
      if (!opener) return
      rerender(page('page', inRow))
      expect(focused()).toBe(opener)
    })

    test.each([
      { what: 'a menu', Row: RowWithMenu, opener: 'More', choice: 'menuitem', name: 'Done' },
      { what: 'a Select', Row: RowWithSelect, opener: /Status/, choice: 'option', name: 'Done' },
      {
        what: 'a calendar',
        Row: RowWithDate,
        opener: /Open the calendar/,
        choice: 'button',
        name: /20 December 2026/,
      },
    ])('from $what that a choice took off', async ({ Row, opener, choice, name }) => {
      show(holds(true, <Row />))
      await press(opener)
      await userEvent.click(await screen.findByRole(choice, { name }))
      await waitFor(() => expect(document.activeElement).toBe(comments()))
      expect(screen.queryByRole('button', { name: opener })).toBeNull()
    })
  })

  test('Drawer: what leaves inside, with nothing before it, leaves the focus to nobody', () => {
    const { rerender } = show(warned(false, true))
    act(() => button('Ticket 44').focus())
    rerender(warned(true, true))
    // A click on its text, then one on the button.
    act(() => (document.activeElement as HTMLElement).blur())
    act(() => button('Skip').focus())
    rerender(warned(true, false))
    expect(focused()).toBe('body')
    rerender(warned(false, false))
    expect(focused()).toBe('Ticket 44')
  })

  test('Drawer: closed by the answer to a question that a message inside asks', () => {
    const { rerender } = show(asked(false, false))
    act(() => button('Ticket 44').focus())
    rerender(asked(true, false))
    // The message has nothing before it: the reader comes to it from nowhere.
    act(() => (document.activeElement as HTMLElement).blur())
    act(() => button('Skip').focus())
    rerender(asked(true, true))
    expect(focused()).toBe('No')
    rerender(asked(false, false))
    expect(focused()).toBe('Ticket 44')
  })

  test('Drawer: the button that a question gave it back to leaves before the drawer does', () => {
    const { rerender } = show(asked(false, false))
    act(() => button('Ticket 44').focus())
    rerender(asked(true, false))
    act(() => (document.activeElement as HTMLElement).blur())
    act(() => button('Skip').focus())
    rerender(asked(true, true))
    rerender(asked(true, false))
    expect(focused()).toBe('Skip')
    rerender(asked(true, false, false))
    expect(focused()).toBe('body')
    rerender(asked(false, false, false))
    expect(focused()).toBe('Ticket 44')
  })

  // In Chromium, the next Tab goes on from the last thing that was scrolled to: here, a choice.
  test('Combobox: when it leaves, the browser is told where the reader was', () => {
    const { rerender } = show(townToFill(true))
    const scrolledTo = vi.fn()
    for (const reader of ['in it', 'elsewhere']) {
      rerender(townToFill(true))
      const field = screen.getByRole('combobox')
      act(() => (reader === 'in it' ? field : button('Next')).focus())
      field.scrollIntoView = (options) => {
        scrolledTo(reader, options)
        document.documentElement.scrollTop = 0
      }
      document.documentElement.scrollTop = 900
      rerender(townToFill(false))
      expect(document.documentElement.scrollTop).toBe(900)
    }
    // At once, even in an app that scrolls slowly: the field is about to go.
    expect(scrolledTo.mock.calls).toEqual([['in it', { behavior: 'instant', block: 'nearest' }]])
  })

  test('Select: closed, its button knows that it has it again', async () => {
    show(<Select label="Status" options={['To do', 'Done']} />)
    await press(/Status/)
    expect(await screen.findByRole('option', { name: 'Done' })).toBeDefined()
    await userEvent.keyboard('{Escape}')
    // React Aria gives it back by itself, and says so on the button.
    await waitFor(() => expect(button(/Status/).hasAttribute('data-focused')).toBe(true))
  })

  test('DateField: it knows, the app does not, and the page stays where it is', () => {
    const onFocus = vi.fn()
    const onChange = vi.fn()
    const page = (message: boolean) => (
      <div onFocus={onFocus}>
        <DateField label="End" defaultValue="2026-12-31" onChange={onChange} />
        {message && <Toast onClose={no}>Saved</Toast>}
      </div>
    )
    const { rerender } = show(page(false))
    const month = within(screen.getByRole('group')).getByText('12')
    // React Aria does it to a date that gets the focus.
    month.scrollIntoView = () => {
      document.documentElement.scrollTop = 0
    }
    act(() => month.focus())
    rerender(page(true))
    act(() => button('Close').focus())
    onFocus.mockClear()
    document.documentElement.scrollTop = 900
    rerender(page(false))
    expect(document.activeElement).toBe(month)
    expect(onFocus).not.toHaveBeenCalled()
    expect(document.documentElement.scrollTop).toBe(900)
    // There is no 31 November: the field puts it right when it hears the focus leave.
    fireEvent.keyDown(month, { key: 'ArrowDown' })
    expect(onChange).not.toHaveBeenCalled()
    act(() => month.blur())
    expect(onChange).toHaveBeenLastCalledWith('2026-11-30')
  })

  test.each([
    { what: 'Dialog', above: question },
    { what: 'Drawer', above: details },
    { what: 'Toast', above: saved },
    { what: 'Drawer left from its menu', above: menuInDrawer, leave: () => choose('More', 'No') },
  ])('$what: nothing opens because the focus comes back', async ({ above, leave }) => {
    const user = userEvent.setup()
    const goBack = leave ?? (() => press('No'))
    const onFocus = vi.fn()
    show(
      <Opens
        from={(open) => (
          <div onFocus={onFocus}>
            <Combobox label="Town" options={['Lyon', 'Paris']} onChange={open} />
            <Tooltip text="For good">
              <Button onClick={open}>Delete</Button>
            </Tooltip>
          </div>
        )}
        above={above}
      />,
    )
    // Coming in opens the list, with every choice.
    await user.click(screen.getByRole('textbox'))
    await user.tab()
    expect(await screen.findAllByRole('option')).toHaveLength(2)
    await user.keyboard('Pa{ArrowDown}{Enter}')
    onFocus.mockClear()
    await goBack()
    expect(document.activeElement).toBe(screen.getByRole('combobox'))
    // It opens a moment after the reader comes in.
    await act(() => new Promise((done) => setTimeout(done, 100)))
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(onFocus).not.toHaveBeenCalled()
    // It is still told what the reader types.
    await user.keyboard('{Backspace}')
    expect(screen.getAllByRole('option')).toHaveLength(1)

    await user.keyboard('{Escape}')
    await press('Delete')
    await goBack()
    expect(focused()).toBe('Delete')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  test.each([
    { what: 'Drawer', above: details },
    { what: 'Toast', above: saved },
  ])('$what: to a mark drawn in a chart', async ({ above }) => {
    show(
      <Opens
        from={(open) => (
          <svg>
            <circle role="button" tabIndex={0} aria-label="15 December" onKeyDown={open} />
          </svg>
        )}
        above={above}
      />,
    )
    await press('15 December')
    await press('No')
    expect(focused()).toBe('15 December')
  })

  test('Drawer: `inline` comes and goes with the size of the window, not the focus', () => {
    const { rerender } = show(commented({ open: false }))
    act(() => button('Ticket 44').focus())
    rerender(commented({ open: true }))
    const comment = screen.getByRole('textbox', { name: 'Comment' })
    act(() => comment.focus())
    for (const inline of [true, false, true]) {
      rerender(commented({ open: true, inline }))
      expect(document.activeElement).toBe(comment)
    }
    // In the page too, it gives it back.
    rerender(commented({ open: false, inline: true }))
    expect(focused()).toBe('Ticket 44')
    // Above the page, it takes it.
    rerender(commented({ open: true, inline: true }))
    expect(focused()).toBe('Ticket 44')
    rerender(commented({ open: true }))
    expect(document.activeElement).toBe(screen.getByRole('complementary'))
  })

  test('Drawer: what had it was in the shadow root of another library', () => {
    const host = React.createRef<HTMLDivElement>()
    const page = (open: boolean) => (
      <>
        <Button>Ticket 44</Button>
        <Drawer open={open} onClose={no} title="Ticket 44">
          <div ref={host} />
        </Drawer>
      </>
    )
    const { rerender } = show(page(false))
    act(() => button('Ticket 44').focus())
    rerender(page(true))
    const inner = document.createElement('button')
    host.current!.attachShadow({ mode: 'open' }).append(inner)
    act(() => inner.focus())
    expect(document.activeElement).toBe(host.current)
    rerender(page(false))
    expect(focused()).toBe('Ticket 44')
  })

  test('Drawer: a dialog of the app opened from it changes nothing to its own way back', async () => {
    const own = React.createRef<HTMLDialogElement>()
    show(
      <Opens
        from={(open) => <Button onClick={open}>Ticket 44</Button>}
        above={(open, close) => (
          <>
            <Drawer open={open} onClose={close} title="Ticket 44">
              <Button onClick={() => own.current!.showModal()}>Share</Button>
            </Drawer>
            <dialog ref={own}>
              <Button onClick={() => own.current!.close()}>Copy the link</Button>
            </dialog>
          </>
        )}
      />,
    )
    await press('Ticket 44')
    await press('Share')
    await press('Copy the link')
    // A browser does it by itself.
    act(() => button('Share').focus())
    await userEvent.keyboard('{Escape}')
    expect(focused()).toBe('Ticket 44')
  })

  test('Drawer and Toast: going from one to the other and back loses nobody', () => {
    const { rerender } = show(drawerAndToast(false, false))
    act(() => button('Ticket 44').focus())
    rerender(drawerAndToast(true, true))
    for (const name of ['Undo', 'Save', 'Undo', 'Save']) act(() => button(name).focus())
    rerender(drawerAndToast(false, false))
    expect(focused()).toBe('Ticket 44')
  })
})

/** What React waits for, for good. */
const never = new Promise<never>(() => {})
const Loading = () => React.use(never)

const afterField = (shown: React.ReactNode) => (
  <>
    <Field label="Name" />
    {shown}
  </>
)
/** A message for each of these branches, with its button. */
const behind = (...branches: string[]) =>
  afterField(
    branches.map((name) => (
      <Notice key={name} title={`${name} is behind.`} action={<Button>{name}</Button>} />
    )),
  )

/** Tells what has the focus as it opens. */
function Looks({ onOpen }: { onOpen: (had: string | null) => void }) {
  const look = React.useEffectEvent(() => {
    onOpen(focused())
  })
  React.useLayoutEffect(() => look(), [])
  return null
}

/** A window with these projects open, the first one on. */
const projects = (open: string[], close = (_id: string) => {}) => (
  <WindowBar
    tabs={open.map((label) => ({ id: label, label }))}
    value={open[0] ?? null}
    onClose={close}
    addLabel="Open a project"
  />
)
function Projects() {
  const [open, set] = React.useState(['orbit', 'shop', 'api'])
  return projects(open, (id) => set(open.filter((each) => each !== id)))
}

/** The same projects in other lists, where the content closes them. */
const contentOf = (id: string, close: (id: string) => void) => (
  <>
    <Button onClick={() => close(id)}>{`Close ${id}`}</Button>
    {more('Close it', () => close(id))}
  </>
)
const inTabs = (open: string[], close: (id: string) => void) => (
  <Tabs
    label="Projects"
    defaultValue="shop"
    items={open.map((id) => ({ id, label: id, content: contentOf(id, close) }))}
  />
)
const inRows = (open: string[], close: (id: string) => void) => (
  <Accordion
    defaultValue="shop"
    items={open.map((id) => ({ id, title: id, content: contentOf(id, close) }))}
  />
)
/** What takes the focus when "shop" closes: what follows it, or the tab that is shown. */
const LISTS = [
  { what: 'WindowBar', list: projects, next: 'api' },
  { what: 'Accordion', list: inRows, next: 'api' },
  { what: 'Tabs', list: inTabs, next: 'orbit' },
]
/**
 * A Dialog opens when a project is closed. It `asks` before, and its answer closes the project, or it
 * says it at the same time. It comes `first` in the page, or after the list.
 */
const CLOSINGS = LISTS.flatMap((each) =>
  [true, false].flatMap((asks) => [true, false].map((first) => ({ ...each, asks, first }))),
)
function Closes({ list, asks, first }: Pick<(typeof CLOSINGS)[number], 'list' | 'asks' | 'first'>) {
  const [open, set] = React.useState(['orbit', 'shop', 'api'])
  const [closed, tell] = React.useState<string | null>(null)
  const remove = (id: string | null) => set(open.filter((each) => each !== id))
  const answer = () => {
    remove(closed)
    tell(null)
  }
  const dialog = (
    <Dialog
      open={closed !== null}
      onClose={() => tell(null)}
      title="Closed"
      actions={<Button onClick={answer}>Fine</Button>}
    />
  )
  const close = (id: string) => {
    if (!asks) remove(id)
    tell(id)
  }
  return (
    <>
      {first && dialog}
      {list(open, close)}
      {!first && dialog}
    </>
  )
}

/** An order in three steps: each one leads to the payment, or leaves. */
function Order() {
  const [open, set] = React.useState(['Address', 'Payment', 'Summary'])
  const [on, go] = React.useState('Address')
  return (
    <Tabs
      label="Order"
      value={on}
      onChange={go}
      items={open.map((label) => ({
        id: label,
        label,
        content: (
          <>
            <Button onClick={() => go('Payment')}>Next step</Button>
            <Button onClick={() => set(open.filter((each) => each !== label))}>Skip</Button>
          </>
        ),
      }))}
    />
  )
}

/** Branches that are kept or deleted from their own row. */
function Branches() {
  const [rows, set] = React.useState(['main', 'pay', 'cart'])
  const [open, toggle] = React.useState<string | null>(null)
  return (
    <Accordion
      value={open}
      onChange={toggle}
      items={rows.map((title) => ({
        id: title,
        title,
        content: (
          <>
            <Button onClick={() => toggle(null)}>Keep</Button>
            <Button onClick={() => set(rows.filter((each) => each !== title))}>Delete</Button>
          </>
        ),
      }))}
    />
  )
}

/** A tab and a row, with something to finish in each. */
const work = (done: boolean) => {
  const content = done ? 'Done' : <Button>Finish</Button>
  return (
    <>
      <Tabs label="Order" items={[{ id: 'a', label: 'Address', content }]} />
      <Accordion defaultValue="a" items={[{ id: 'a', title: 'main', content }]} />
    </>
  )
}

/** A task in two steps, whose bars have a way back from the second one only. */
function Task() {
  const [first, set] = React.useState(false)
  const back = first ? {} : { onBack: () => set(true) }
  return (
    <>
      <ScreenBar title="Move" {...back} onClose={no} />
      <ActionBar {...back} backLabel="Sites" action={<Button>Next</Button>} />
    </>
  )
}

test.each([
  { what: 'ActionBar', pressed: 'Sites', next: 'Next' },
  { what: 'ScreenBar', pressed: 'Back', next: 'Close' },
])('$what: its back button leaves, and what follows takes the focus', ({ pressed, next }) => {
  show(<Task />)
  act(() => button(pressed).focus())
  fireEvent.click(button(pressed))
  expect(screen.queryByRole('button', { name: pressed })).toBeNull()
  expect(document.activeElement).toBe(button(next))
})

describe('what comes and goes in the page gives the focus back', () => {
  test.each([
    {
      what: 'ActionBar',
      pressed: 'Archive',
      before: <ActionBar action={<Button>Archive</Button>}>2 selected</ActionBar>,
      after: null,
    },
    {
      what: 'SaveBar',
      pressed: 'Save',
      before: (
        <SaveBar onDiscard={no} onSave={no} saveLabel="Save">
          1 change
        </SaveBar>
      ),
      after: null,
    },
    {
      what: 'Notice',
      pressed: 'Restart',
      before: <Notice title="A new version is ready." action={<Button>Restart</Button>} />,
      after: null,
    },
    {
      what: 'Notice that stays',
      pressed: 'Rebase',
      before: <Notice tone="warn" title="1 branch is behind." action={<Button>Rebase</Button>} />,
      after: <Notice tone="ok" title="Every branch is up to date." />,
    },
    {
      what: 'Toast that stays',
      pressed: 'Undo',
      before: (
        <Toast onClose={no} action={{ label: 'Undo', onSelect: no }}>
          Moved
        </Toast>
      ),
      after: <Toast onClose={no}>Put back</Toast>,
    },
    {
      what: 'EmptyState',
      pressed: 'Clear the filter',
      before: <EmptyState title="No ticket" action={<Button>Clear the filter</Button>} />,
      after: 'Every ticket',
    },
    {
      what: 'Launch that stays',
      pressed: 'Start',
      before: (
        <Launch title="shop">
          <Button>Start</Button>
        </Launch>
      ),
      after: <Launch title="Starting shop" busy />,
    },
  ])('$what: its button leaves once it is pressed', ({ pressed, before, after }) => {
    // Then again, with the reader in another window: the button remains the one that has the focus.
    for (const away of [false, true]) {
      const { rerender, unmount } = show(afterField(before))
      const field = screen.getByRole('textbox', { name: 'Name' })
      act(() => field.focus())
      act(() => button(pressed).focus())
      if (away) fireEvent.blur(button(pressed))
      rerender(afterField(after))
      expect(screen.queryByRole('button', { name: pressed })).toBeNull()
      expect(document.activeElement).toBe(field)
      // Its button has given it back. It takes it from nobody when it leaves too.
      act(() => field.blur())
      rerender(afterField(null))
      expect(focused()).toBe('body')
      unmount()
    }
  })

  // A browser takes it off a button that the app disables.
  test.each([
    {
      what: 'Drawer',
      draw: (action: React.ReactNode) => (
        <Drawer open onClose={no} title="Ticket 44">
          {action}
        </Drawer>
      ),
    },
    { what: 'Notice', draw: (action: React.ReactNode) => <Notice title="Late" action={action} /> },
    {
      what: 'Accordion',
      draw: (action: React.ReactNode) => (
        <Accordion defaultValue="pay" items={[{ id: 'pay', title: 'pay', content: action }]} />
      ),
      after: <Accordion items={[{ id: 'main', title: 'main', content: null }]} />,
      next: 'main',
    },
    {
      what: 'Tabs',
      draw: (action: React.ReactNode) => (
        <Tabs label="Branches" items={[{ id: 'pay', label: 'pay', content: action }]} />
      ),
      after: <Tabs label="Branches" items={[{ id: 'main', label: 'main', content: null }]} />,
      next: 'main',
    },
  ])('$what: its button was disabled while the app was saving', ({ draw, after, next }) => {
    // Then again, with a reader who goes elsewhere meanwhile, and nowhere in the end.
    for (const leaves of [false, true]) {
      const { rerender, unmount } = show(afterField(null))
      const field = screen.getByRole('textbox', { name: 'Name' })
      act(() => field.focus())
      rerender(afterField(draw(<Button>Save</Button>)))
      act(() => button('Save').focus())
      rerender(afterField(draw(<Button disabled>Save</Button>)))
      if (leaves) act(() => field.focus())
      act(() => (leaves ? field : button('Save')).blur())
      // Then the app draws something else.
      rerender(afterField(draw(<Button disabled>Save</Button>)))
      expect(focused()).toBe('body')
      rerender(afterField(after))
      if (leaves) expect(focused()).toBe('body')
      else
        expect(document.activeElement).toBe(next ? screen.getByText(next).closest('button') : field)
      unmount()
    }
  })

  test('Notice: one that the focus left long ago gives back nothing', () => {
    const { rerender } = show(behind('main', 'pay'))
    act(() => screen.getByRole('textbox', { name: 'Name' }).focus())
    act(() => button('main').focus())
    act(() => button('main').blur())
    // This one has the focus, and nothing had it before.
    act(() => button('pay').focus())
    rerender(behind('main'))
    rerender(behind())
    expect(focused()).toBe('body')
  })

  // While something loads in it, React hides what is around.
  test.each([
    {
      by: 'Suspense',
      draw: (content: React.ReactNode, hidden: boolean) => (
        <React.Suspense>
          {content}
          {hidden && <Loading />}
        </React.Suspense>
      ),
    },
    {
      by: 'Activity',
      draw: (content: React.ReactNode, hidden: boolean) => (
        <React.Activity mode={hidden ? 'hidden' : 'visible'}>{content}</React.Activity>
      ),
    },
  ])('Drawer and Notice: hidden by $by', async ({ draw }) => {
    const ticket = (
      <>
        {details(true, no)}
        <Notice title="1 branch is behind." action={<Button>Rebase</Button>} />
      </>
    )
    const { rerender } = show(afterField(null))
    const field = screen.getByRole('textbox', { name: 'Name' })
    const hideFrom = async (pressed: string) => {
      rerender(afterField(draw(ticket, false)))
      act(() => field.focus())
      act(() => button(pressed).focus())
      await act(async () => rerender(afterField(draw(ticket, true))))
      return document.activeElement
    }
    expect(await hideFrom('No')).toBe(field)
    expect(await hideFrom('Rebase')).toBe(field)
  })

  // While its list is open, a browser gives the focus to nothing else in the page.
  test.each([
    {
      what: 'Drawer',
      above: (open, close) =>
        open && (
          <Drawer open onClose={close} title="Ticket 44">
            {more('Skip', close)}
          </Drawer>
        ),
    },
    {
      what: 'Dialog',
      above: (open, close) => (
        <Dialog open={open} onClose={close} title="Ticket 44" actions={more('Skip', close)} />
      ),
    },
    {
      what: 'Notice',
      above: (open, close) => open && <Notice title="Too late" action={more('Skip', close)} />,
    },
    {
      what: 'EmptyState',
      above: (open, close) => open && <EmptyState title="Empty" action={more('Skip', close)} />,
    },
    {
      what: 'Launch',
      above: (open, close) => open && <Launch title="shop">{more('Skip', close)}</Launch>,
    },
  ] satisfies { what: string; above: React.ComponentProps<typeof Opens>['above'] }[])(
    '$what: it leaves with a choice made in its menu',
    async ({ above }) => {
      show(<Opens from={(open) => <Button onClick={open}>Ticket 44</Button>} above={above} />)
      await press('Ticket 44')
      await choose('More', 'Skip')
      expect(screen.queryByRole('button', { name: 'More' })).toBeNull()
      expect(focused()).toBe('Ticket 44')
    },
  )

  // An app can write it, and the strict mode of React plays the effects of what appears twice.
  // oxlint-disable-next-line jsx-a11y/no-autofocus
  const sync = <Button autoFocus>Sync</Button>
  test.each([
    {
      what: 'Drawer',
      message: (
        <Drawer open onClose={no} title="Ticket 44">
          {sync}
        </Drawer>
      ),
    },
    { what: 'Notice', message: <Notice title="1 branch is behind." action={sync} /> },
    { what: 'EmptyState', message: <EmptyState title="No ticket" action={sync} /> },
    { what: 'Launch', message: <Launch title="shop">{sync}</Launch> },
  ])('$what: a button that takes it as it appears keeps it', ({ message }) => {
    const { rerender } = show(afterField(null))
    act(() => screen.getByRole('textbox', { name: 'Name' }).focus())
    rerender(afterField(message))
    expect(focused()).toBe('Sync')
  })

  test.each(CLOSINGS)(
    '$what: an item that a Dialog is about (asks: $asks, first: $first)',
    async ({ list, next, asks, first }) => {
      show(<Closes list={list} asks={asks} first={first} />)
      await press('Close shop')
      expect(focused()).toBe('Fine')
      await press('Fine')
      expect(screen.queryByRole('button', { name: 'Close shop' })).toBeNull()
      expect(focused()).toBe(next)
    },
  )

  test.each(LISTS.slice(1))(
    '$what: an item closed from the menu of its content',
    async ({ list, next }) => {
      const { rerender } = show(list(['orbit', 'shop', 'api'], () => rerender(left)))
      const left = list(['orbit', 'api'], no)
      await choose('More', 'Close it')
      expect(focused()).toBe(next)
    },
  )

  test('WindowBar: a tab that closes gives it to the next one, the last one to the one before', async () => {
    show(<Projects />)
    await press('Close orbit')
    expect(focused()).toBe('shop')
    await press('Close api')
    expect(focused()).toBe('shop')
    // Without any tab, there is one thing left to do.
    await press('Close shop')
    expect(focused()).toBe('Open a project')
  })

  test('WindowBar: a tab that the app closes elsewhere takes the focus from nobody', () => {
    const { rerender } = show(projects(['orbit', 'shop', 'api', 'web']))
    act(() => button('api').focus())
    rerender(projects(['shop', 'api', 'web']))
    expect(focused()).toBe('api')
    // The place is the one it had just before, not the one where the focus found it.
    rerender(projects(['shop', 'web']))
    expect(focused()).toBe('web')
    act(() => button('web').blur())
    rerender(projects(['shop']))
    expect(focused()).toBe('body')
  })

  // React takes it out of the page to put it elsewhere, gives it the focus again, and says nothing.
  test.each(LISTS)('$what: an item that changes place, then leaves', ({ list, next }) => {
    const { rerender } = show(list(['shop', 'orbit', 'api'], no))
    act(() => screen.getByText('shop').closest('button')!.focus())
    rerender(list(['orbit', 'shop', 'api'], no))
    expect(focused()).toBe('shop')
    rerender(list(['orbit', 'api'], no))
    expect(focused()).toBe(next)
  })

  test('WindowBar: two tabs that close while the reader is in another window', () => {
    const { rerender } = show(projects(['orbit', 'shop', 'api']))
    act(() => button('shop').focus())
    const comeBack = goAway()
    rerender(projects(['orbit', 'api']))
    expect(focused()).toBe('api')
    rerender(projects(['orbit']))
    expect(focused()).toBe('orbit')
    comeBack()
  })

  test.each(LISTS)('$what: the page does not move to what takes it', ({ list, next }) => {
    const { rerender } = show(list(['orbit', 'shop', 'api'], no))
    act(() => screen.getByText('shop').closest('button')!.focus())
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    rerender(list(['orbit', 'api'], no))
    expect(focused()).toBe(next)
    expect(focus.mock.calls).toEqual([[{ preventScroll: true }]])
    focus.mockRestore()
  })

  // Like a `<dialog>` of the app: the browser gives the focus back to what had it as it opened.
  test.each([
    { what: 'Toast', shown: (open: boolean) => saved(open, no), leaves: 'No', takes: 'Ticket 44' },
    {
      what: 'WindowBar',
      shown: (open: boolean) => projects(open ? ['orbit', 'shop'] : ['shop']),
      leaves: 'orbit',
      takes: 'shop',
    },
  ])('$what: what opens in its place finds it where it goes', ({ shown, leaves, takes }) => {
    const onOpen = vi.fn()
    const page = (open: boolean) => (
      <>
        <Button>Ticket 44</Button>
        {shown(open)}
        {!open && <Looks onOpen={onOpen} />}
      </>
    )
    const { rerender } = show(page(true))
    act(() => button('Ticket 44').focus())
    act(() => button(leaves).focus())
    rerender(page(false))
    expect(onOpen).toHaveBeenNthCalledWith(1, takes)
  })

  test('WindowBar: several tabs that close together give it to the first one that follows', () => {
    const onFocus = vi.fn()
    const page = (open: string[]) => <div onFocus={onFocus}>{projects(open)}</div>
    const { rerender } = show(page(['orbit', 'shop', 'api', 'web', 'docs']))
    act(() => button('shop').focus())
    rerender(page(['orbit', 'web', 'docs']))
    expect(focused()).toBe('web')
    // The app hears that it is on another tab, once.
    expect(onFocus).toHaveBeenCalledTimes(2)
  })

  test('Tabs: a tab that its own content closes or changes gives it to the one that is on', async () => {
    show(<Order />)
    await press('Next step')
    expect(focused()).toBe('Payment')
    await press('Skip')
    expect(focused()).toBe('Address')
    // The last one has nobody to give it to.
    await press('Skip')
    await press('Skip')
    expect(screen.queryByRole('tab')).toBeNull()
    expect(focused()).toBe('body')
  })

  test('Accordion: a row closed from its content takes it back, and the next one when it is gone', async () => {
    show(<Branches />)
    await press('pay')
    await press('Keep')
    expect(focused()).toBe('pay')
    await press('pay')
    await press('Delete')
    expect(focused()).toBe('cart')
    await press('cart')
    await press('Delete')
    expect(focused()).toBe('main')
    await press('main')
    await press('Delete')
    expect(screen.queryByRole('listitem')).toBeNull()
    expect(focused()).toBe('body')
  })

  // In a long list, the page would jump to the tab, or to the row, each time something is done in it.
  test('Tabs and Accordion: what leaves inside, while the tab or the row stays, is for the app', () => {
    for (const at of [0, 1]) {
      const { rerender, unmount } = show(work(false))
      act(() => screen.getAllByRole('button', { name: 'Finish' })[at]!.focus())
      rerender(work(true))
      expect(focused()).toBe('body')
      unmount()
    }
  })
})

/** A ticket on a Board, its details, and the message that says that it moved. */
function Tickets({ ask }: { ask?: boolean }) {
  const [column, setColumn] = React.useState('todo')
  const [before, setBefore] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [to, setTo] = React.useState<string | null>(null)
  const move = (next: string) => {
    setBefore(column)
    setColumn(next)
  }
  return (
    <>
      <Board
        label="Tickets"
        columns={COLUMNS}
        cards={[{ id: '44', column, title: 'Pay' }]}
        onSelect={() => setOpen(true)}
        onMove={(_, next) => (ask ? setTo(next) : move(next))}
      />
      <Drawer open={open} onClose={() => setOpen(false)} title="Ticket 44">
        <Button onClick={() => setColumn('done')}>Finish</Button>
      </Drawer>
      <Dialog
        open={to !== null}
        onClose={() => setTo(null)}
        title="Move it?"
        actions={
          <Button
            onClick={() => {
              move(to!)
              setTo(null)
            }}
          >
            Yes
          </Button>
        }
      />
      {before && (
        <Toast
          onClose={() => setBefore(null)}
          action={{
            label: 'Undo',
            onSelect: () => {
              setColumn(before)
              setBefore(null)
            },
          }}
        >
          Moved
        </Toast>
      )}
    </>
  )
}

/** Two boards of the same page. Each has its ticket 44, and only the one of the second moves. */
const boardOf = (label: string, column: string) => (
  <Board label={label} columns={COLUMNS} cards={[{ id: '44', column, title: label }]} />
)
const boards = (column: string) => (
  <>
    {boardOf('Shop', 'todo')}
    {boardOf('Api', column)}
  </>
)

/** Two cards in this order, and the column of "Pay". */
const sorted = (order: string[], column = 'todo') => (
  <Board
    label="Tickets"
    columns={COLUMNS}
    cards={order.map((id) => ({ id, title: id, column: id === 'Pay' ? column : 'todo' }))}
  />
)

describe('a card that moved is another element, and still the same one', () => {
  test('Drawer: the card that it was opened from changed column meanwhile', async () => {
    show(<Tickets />)
    await press('Pay')
    await press('Finish')
    expect(columnOf('Pay')).toBe('Done')
    await userEvent.keyboard('{Escape}')
    expect(focused()).toBe('Pay')
  })

  test('Toast: "Undo" puts the card back in its column, and the focus on it', async () => {
    show(<Tickets />)
    act(() => button('Pay').focus())
    await userEvent.keyboard('{ArrowRight}')
    await press('Undo')
    expect(columnOf('Pay')).toBe('To do')
    expect(focused()).toBe('Pay')
  })

  test('Toast: closed, the card has the focus again, and keeps it when it moves', async () => {
    show(<Tickets />)
    act(() => button('Pay').focus())
    await userEvent.keyboard('{ArrowRight}')
    await press('Close')
    await userEvent.keyboard('{ArrowLeft}')
    expect(columnOf('Pay')).toBe('To do')
    expect(focused()).toBe('Pay')
  })

  test.each([
    { by: 'an arrow', ask: () => userEvent.keyboard('{ArrowRight}') },
    {
      by: 'its menu',
      ask: async () => {
        await press('Move Pay')
        await userEvent.click(await screen.findByRole('menuitem', { name: /^Done/ }))
      },
    },
  ])('Dialog: the card moves with the answer, asked by $by', async ({ ask }) => {
    show(<Tickets ask />)
    act(() => button('Pay').focus())
    await ask()
    await press('Yes')
    expect(columnOf('Pay')).toBe('Done')
    expect(focused()).toBe('Pay')
  })

  test('Board: the same id on another board is another card', () => {
    const { rerender } = show(boards('todo'))
    act(() => button('Api').focus())
    rerender(boards('done'))
    expect(focused()).toBe('Api')
  })

  test('Board: a card that changed place in its column, then goes to another one', () => {
    const { rerender } = show(sorted(['Pay', 'Refund']))
    act(() => button('Pay').focus())
    rerender(sorted(['Refund', 'Pay']))
    rerender(sorted(['Refund', 'Pay'], 'done'))
    expect(columnOf('Pay')).toBe('Done')
    expect(focused()).toBe('Pay')
  })

  test('Board: the page follows a card that the reader moves, not one that someone else does', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    // On a phone, the last column is out of sight.
    const box = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return new DOMRect(this.matches('.ih-board__col:last-child *') ? 300 : 0, 0, 260, 60)
    })
    const { unmount } = show(<Tickets />)
    act(() => button('Pay').focus())
    await userEvent.keyboard('{ArrowRight}')
    expect(columnOf('Pay')).toBe('Done')
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: false })
    expect(screen.getByRole('group', { name: 'Tickets' }).scrollLeft).toBeGreaterThan(0)
    unmount()
    const { rerender } = show(boards('todo'))
    act(() => button('Api').focus())
    const api = screen.getByRole('group', { name: 'Api' })
    const at = api.scrollLeft
    rerender(boards('done'))
    expect(focused()).toBe('Api')
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: true })
    expect(api.scrollLeft).toBe(at)
    // The reader goes there.
    act(() => button('Api').blur())
    act(() => button('Api').focus())
    expect(api.scrollLeft).toBeGreaterThan(at)
    focus.mockRestore()
    box.mockRestore()
  })
})

// A widget in the page of someone else, or another window of the same app.
describe.each([
  { where: 'a shadow root', enter: (host: Element) => host.attachShadow({ mode: 'closed' }) },
  {
    where: 'a frame',
    enter: (host: Element) =>
      host.appendChild(document.createElement('iframe')).contentDocument!.body,
  },
])('in an app drawn in $where, what leaves gives the focus back', ({ enter }) => {
  test.each([
    {
      what: 'Toast',
      draw: (left: boolean) => (
        <>
          <Button>Pay</Button>
          {!left && <Toast onClose={no}>Saved</Toast>}
        </>
      ),
      pressed: 'Close',
    },
    {
      what: 'Drawer',
      draw: (left: boolean) => (
        <>
          <Button>Pay</Button>
          {details(!left, no)}
        </>
      ),
      pressed: 'No',
    },
    { what: 'Board', draw: (left: boolean) => boardOf('Pay', left ? 'done' : 'todo') },
  ])('$what', ({ draw, pressed = 'Pay' }) => {
    const host = document.body.appendChild(document.createElement('div'))
    const page = enter(host)
    const container = page.appendChild(document.createElement('div'))
    const { rerender, unmount } = render(<UiProvider>{draw(false)}</UiProvider>, { container })
    const { getByRole } = within(container)
    act(() => getByRole('button', { name: 'Pay' }).focus())
    act(() => getByRole('button', { name: pressed }).focus())
    rerender(<UiProvider>{draw(true)}</UiProvider>)
    const { activeElement } = container.getRootNode() as Document | ShadowRoot
    expect(activeElement).toBe(getByRole('button', { name: 'Pay' }))
    unmount()
    host.remove()
  })
})
