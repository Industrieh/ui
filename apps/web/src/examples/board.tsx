import { Board } from '@industrieh/ui-react'
import { useState } from 'react'

const START = [
  { id: '44', code: 'shop#44', column: 'todo', title: 'Show the delivery date', who: '' },
  {
    id: '41',
    code: 'shop#41',
    column: 'progress',
    title: 'Pay with a saved card',
    who: 'Maya Chen',
  },
  {
    id: '38',
    code: 'shop#38',
    column: 'blocked',
    title: 'Search the catalog',
    who: 'Maya Chen',
    note: 'Waiting for access',
    noteTone: 'warn' as const,
  },
  { id: '35', code: 'shop#35', column: 'done', title: 'Cart badge', who: 'Noah Reed' },
]

export default function BoardExample() {
  const [cards, setCards] = useState(START)
  return (
    <Board
      label="Tickets"
      columns={[
        { id: 'todo', label: 'To do' },
        { id: 'progress', label: 'In progress', icon: 'clock' },
        { id: 'blocked', label: 'Blocked', tone: 'warn' },
        { id: 'done', label: 'Done', tone: 'ok' },
      ]}
      cards={cards}
      onMove={(id, column) => setCards(cards.map((c) => (c.id === id ? { ...c, column } : c)))}
    />
  )
}
