import tokens from '@industrieh/ui-styles/tokens.json'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { expect, test, vi } from 'vitest'

import { WindowBar } from '../src/desktop'
import {
  Board,
  Button,
  Combobox,
  DateField,
  Menu,
  Select,
  Toast,
  Tooltip,
  Tree,
  UiProvider,
} from '../src/index'

const fr = (node: React.ReactNode) => render(<UiProvider locale="fr-FR">{node}</UiProvider>)

test('les couleurs écrites dans les composants existent dans ui-styles', () => {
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

test('Menu : s’ouvre au clavier, se parcourt et rend le focus', async () => {
  const user = userEvent.setup()
  const rename = vi.fn()
  fr(
    <Menu
      label="Actions"
      items={[
        { label: 'Ouvrir' },
        { label: 'Renommer', onSelect: rename },
        'separator',
        { label: 'Supprimer', danger: true },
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

test('Select : donne la valeur choisie, pas un événement', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  fr(
    <Select
      label="Statut"
      defaultValue="todo"
      onChange={onChange}
      options={[
        { value: 'todo', label: 'À faire', icon: 'circle' },
        { value: 'blocked', label: 'Bloqué', icon: 'warning', tone: 'warn' },
      ]}
    />,
  )
  const button = screen.getByRole('button', { name: /Statut/ })
  expect(within(button).getByText('À faire')).toBeTruthy()
  await user.click(button)
  await user.click(await screen.findByRole('option', { name: 'Bloqué' }))
  expect(onChange).toHaveBeenCalledWith('blocked')
  expect(within(button).getByText('Bloqué')).toBeTruthy()
})

test('Combobox : filtre en tapant, et dit quand rien ne correspond', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  fr(
    <Combobox
      label="Branche"
      options={['main', 'feat/checkout', 'feat/search']}
      onChange={onChange}
    />,
  )
  const input = screen.getByRole('combobox', { name: 'Branche' })
  await user.type(input, 'check')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  await user.keyboard('{ArrowDown}{Enter}')
  expect(onChange).toHaveBeenCalledWith('feat/checkout')
  await user.clear(input)
  await user.type(input, 'zzz')
  expect(screen.getByText('Aucun résultat')).toBeTruthy()
})

test('DateField : donne une date sans heure, dans l’ordre de la langue', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  fr(<DateField label="Fin" defaultValue="2026-12-27" onChange={onChange} />)
  expect(screen.getAllByRole('spinbutton').map((s) => s.textContent)).toEqual(['27', '12', '2026'])
  await user.click(screen.getByRole('button', { name: /Ouvrir le calendrier/ }))
  await user.click(await screen.findByRole('button', { name: /30 décembre 2026/ }))
  expect(onChange).toHaveBeenCalledWith('2026-12-30')
})

test('Tooltip : nomme un bouton au focus', async () => {
  const user = userEvent.setup()
  fr(
    <Tooltip text="Tout récupérer" shortcut="R">
      <Button icon="refresh" label="Récupérer" />
    </Tooltip>,
  )
  await user.tab()
  expect((await screen.findByRole('tooltip')).textContent).toContain('Tout récupérer')
})

test('les mots des composants suivent la langue', () => {
  const tabs = [{ id: 'a', label: 'shop' }]
  const bar = <WindowBar tabs={tabs} value="a" addLabel="Open" onClose={() => {}} />
  const { unmount } = render(<UiProvider locale="en-GB">{bar}</UiProvider>)
  expect(screen.getByRole('button', { name: 'Close shop' })).toBeTruthy()
  unmount()
  fr(bar)
  expect(screen.getByRole('button', { name: 'Fermer shop' })).toBeTruthy()
})

test('Board : une carte change de colonne avec les flèches', async () => {
  const user = userEvent.setup()
  const onMove = vi.fn()
  fr(
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'À faire' },
        { id: 'done', label: 'Terminé' },
      ]}
      cards={[{ id: '1', column: 'todo', title: 'Payer' }]}
      onMove={onMove}
    />,
  )
  screen.getByRole('button', { name: /Payer/ }).focus()
  await user.keyboard('{ArrowRight}')
  expect(onMove).toHaveBeenCalledWith('1', 'done')
})

test('Tree : deux nœuds parents l’un de l’autre ne bloquent pas la page', async () => {
  const user = userEvent.setup()
  fr(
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

test('Toast : se ferme seul, et attend tant qu’on le survole', async () => {
  vi.useFakeTimers()
  try {
    const onClose = vi.fn()
    fr(
      <Toast onClose={onClose} duration={1000}>
        Ticket déplacé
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
