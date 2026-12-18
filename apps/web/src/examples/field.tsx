import { Field } from '@industrieh/ui-react'

export default function FieldExample() {
  return (
    <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">
      <Field label="Project name" hint="Shown in the tab." defaultValue="shop" />
      <Field label="Domain" error="Add an extension, like .com" defaultValue="example" />
      <Field label="Search" icon="search" shortcut="/" placeholder="Find a ticket" />
    </div>
  )
}
