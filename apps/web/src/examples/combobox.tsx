import { Combobox } from '@industrieh/ui-react'

const BRANCHES = [
  'main',
  'release/2.4',
  'feat/checkout',
  'feat/search',
  'fix/cart-total',
  'fix/footer',
]

export default function ComboboxExample() {
  return (
    <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">
      <Combobox label="Branch" options={BRANCHES} placeholder="feat/…" hint="Out of 6 branches." />
      <Combobox label="Parent" options={BRANCHES} error="Choose a release branch." />
    </div>
  )
}
