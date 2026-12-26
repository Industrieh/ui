import { Combobox } from '@industrieh/ui-react'

const SPRINTS = Array.from({ length: 40 }, (_, i) => `Sprint ${i + 1}`)

export default function ComboboxChosenExample() {
  return (
    <div className="max-w-[320px]">
      <Combobox label="Sprint" options={SPRINTS} defaultValue="Sprint 34" />
    </div>
  )
}
