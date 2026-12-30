import { SubNav } from '@industrieh/ui-react'
import { useState } from 'react'

const PAGES = { visits: 'Visits', errors: 'Errors', costs: 'Costs' }

export default function SubNavExample() {
  const [current, setCurrent] = useState('visits')
  return (
    <SubNav
      label="Reports"
      items={Object.entries(PAGES).map(([id, label]) => ({
        label,
        // The page itself: `/reports/visits`.
        href: '#/components/tabs',
        current: id === current,
        onSelect: () => setCurrent(id),
      }))}
    />
  )
}
