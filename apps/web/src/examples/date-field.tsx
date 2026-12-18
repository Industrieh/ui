import { DateField } from '@industrieh/ui-react'

export default function DateFieldExample() {
  return (
    <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">
      <DateField label="Sprint end" defaultValue="2026-12-27" min="2026-12-14" />
      <DateField label="Delivery" hint="Empty until it is known." />
    </div>
  )
}
