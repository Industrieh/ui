import { Segmented } from '@industrieh/ui-react'

export default function SegmentedExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Segmented
        label="View"
        options={[
          { value: 'cards', label: 'Cards' },
          { value: 'board', label: 'Board' },
          { value: 'table', label: 'Table' },
        ]}
      />
      <Segmented
        label="Filter"
        variant="filter"
        options={[
          { value: 'all', label: 'All', count: 12 },
          { value: 'free', label: 'No branch', count: 8 },
        ]}
      />
    </div>
  )
}
