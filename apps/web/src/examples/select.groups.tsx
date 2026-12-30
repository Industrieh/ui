import { Select } from '@industrieh/ui-react'

export default function SelectGroupsExample() {
  return (
    <Select
      label="Machine"
      defaultValue="small"
      className="max-w-[320px]"
      options={[
        { value: 'small', label: 'Small', group: 'Shared' },
        { value: 'medium', label: 'Medium', group: 'Shared' },
        { value: 'large', label: 'Large', group: 'Dedicated' },
        { value: 'huge', label: 'Huge', group: 'Dedicated' },
      ]}
    />
  )
}
