import { Combobox } from '@industrieh/ui-react'

const REGIONS = {
  Europe: ['Berlin', 'Dublin', 'Madrid', 'Milan', 'Oslo', 'Paris'],
  America: ['Austin', 'Montreal', 'Portland', 'Santiago'],
  Asia: ['Mumbai', 'Osaka', 'Seoul', 'Singapore'],
}

export default function ComboboxGroupsExample() {
  return (
    <Combobox
      label="Region"
      placeholder="Type a city"
      className="max-w-[320px]"
      options={Object.entries(REGIONS).flatMap(([group, cities]) =>
        cities.map((city) => ({ value: city, label: city, group })),
      )}
    />
  )
}
