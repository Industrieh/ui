import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'

import { ThemeSwitch } from '../src/index'
import { THEME_KEY } from '../src/lib/theme'
import { show } from './show'

const page = document.documentElement

afterEach(() => {
  delete page.dataset.theme
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** The names of the themes that are on, of every ThemeSwitch of the page. */
const on = () => screen.queryAllByRole('button', { pressed: true }).map((it) => it.textContent)

/** A page hears that `<html>` changed a moment later. */
const change = (does: () => void) =>
  act(async () => {
    does()
    await Promise.resolve()
  })

/** A computer with a setting, which can change. */
function computer(light: boolean) {
  const heard = new Set<() => void>()
  const query = {
    matches: light,
    addEventListener: (_: string, listen: () => void) => heard.add(listen),
    removeEventListener: (_: string, listen: () => void) => heard.delete(listen),
  }
  vi.stubGlobal('matchMedia', () => query)
  return {
    heard,
    turn: (to: boolean) => {
      query.matches = to
      for (const listen of heard) listen()
    },
  }
}

test('shows the theme of the page, changes it, and keeps it', async () => {
  page.dataset.theme = 'dark'
  const onChange = vi.fn()
  show(<ThemeSwitch onChange={onChange} />)
  screen.getByRole('group', { name: 'Dark or light' })
  expect(on()).toEqual(['Dark'])
  await change(() => fireEvent.click(screen.getByRole('button', { name: 'Light' })))
  expect(on()).toEqual(['Light'])
  expect(page.dataset.theme).toBe('light')
  expect(localStorage.getItem(THEME_KEY)).toBe('light')
  expect(onChange.mock.calls).toEqual([['light']])
})

test('puts on the theme of the last visit', () => {
  page.dataset.theme = 'dark'
  localStorage.setItem(THEME_KEY, 'light')
  show(<ThemeSwitch />)
  expect(page.dataset.theme).toBe('light')
  expect(on()).toEqual(['Light'])
})

test('leaves the page as it is when what was kept is not a theme', () => {
  page.dataset.theme = 'dark'
  localStorage.setItem(THEME_KEY, 'sepia')
  show(<ThemeSwitch />)
  expect(page.dataset.theme).toBe('dark')
  expect(on()).toEqual(['Dark'])
})

test('follows the computer until the reader chooses', async () => {
  const { heard, turn } = computer(true)
  const { unmount } = show(<ThemeSwitch />)
  expect(on()).toEqual(['Light'])
  act(() => turn(false))
  expect(on()).toEqual(['Dark'])
  // Nothing was chosen: the page still follows the computer too.
  expect(page.dataset.theme).toBeUndefined()
  expect(localStorage).toHaveLength(0)
  await change(() => fireEvent.click(screen.getByRole('button', { name: 'Light' })))
  act(() => turn(true))
  act(() => turn(false))
  expect(on()).toEqual(['Light'])
  unmount()
  expect(heard.size).toBe(0)
})

test('says the same thing everywhere: twice on a page, in another tab, when the app changes it', async () => {
  page.dataset.theme = 'dark'
  show(
    <>
      <ThemeSwitch />
      <ThemeSwitch label="Display" />
    </>,
  )
  await change(() => fireEvent.click(screen.getAllByRole('button', { name: 'Light' })[1]!))
  expect(on()).toEqual(['Light', 'Light'])
  const told = { key: THEME_KEY, newValue: 'dark' }
  await change(() => window.dispatchEvent(new StorageEvent('storage', told)))
  expect(on()).toEqual(['Dark', 'Dark'])
  await change(() => window.dispatchEvent(new StorageEvent('storage', { ...told, key: 'other' })))
  await change(() => {
    page.dataset.theme = 'light'
  })
  expect(on()).toEqual(['Light', 'Light'])
})

test('held by the app: the page and the browser are left alone', async () => {
  page.dataset.theme = 'dark'
  localStorage.setItem(THEME_KEY, 'dark')
  const onChange = vi.fn()
  const { rerender } = show(<ThemeSwitch value="light" onChange={onChange} />)
  expect(on()).toEqual(['Light'])
  await change(() => fireEvent.click(screen.getByRole('button', { name: 'Dark' })))
  expect(onChange.mock.calls).toEqual([['dark']])
  expect(on()).toEqual(['Light'])
  rerender(<ThemeSwitch value="dark" onChange={onChange} />)
  expect(on()).toEqual(['Dark'])
  await change(() => fireEvent.click(screen.getByRole('button', { name: 'Light' })))
  expect(page.dataset.theme).toBe('dark')
  expect(localStorage.getItem(THEME_KEY)).toBe('dark')
})

const refuse = () => {
  throw new DOMException('Refused', 'SecurityError')
}

test('still works in a browser that keeps nothing', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
  page.dataset.theme = 'dark'
  show(<ThemeSwitch />)
  await change(() => fireEvent.click(screen.getByRole('button', { name: 'Light' })))
  expect(on()).toEqual(['Light'])
})

test('on a server, neither is on: nobody knows the theme there. React then finds it', () => {
  page.dataset.theme = 'light'
  const html = renderToString(<ThemeSwitch />)
  expect(html).toContain('Light')
  expect(html).not.toContain('aria-pressed="true"')
  const container = document.body.appendChild(document.createElement('div'))
  container.innerHTML = html
  // React complains when what it draws first is not what the server sent: see `setup.ts`.
  render(<ThemeSwitch />, { container, hydrate: true })
  expect(on()).toEqual(['Light'])
})

test('speaks French', () => {
  show(<ThemeSwitch />, 'fr-FR')
  screen.getByRole('group', { name: 'Sombre ou clair' })
  expect(screen.getAllByRole('button').map((it) => it.textContent)).toEqual(['Sombre', 'Clair'])
})
