import { Filters } from '@industrieh/ui-react'

export default function FiltersExample() {
  return (
    <Filters
      label="States"
      options={[
        { value: 'ok', label: '2 ready', tone: 'ok' },
        { value: 'warn', label: '1 behind', tone: 'warn' },
      ]}
    />
  )
}
