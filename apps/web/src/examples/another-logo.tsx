import { AppBar } from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop'

const logo = (
  <svg viewBox="0 0 40 24" fill="currentColor" aria-hidden>
    <path d="M0 24 14 0l8 14 4-6 14 16Z" />
  </svg>
)

export default function AnotherLogoExample() {
  return (
    <div className="flex flex-col gap-4">
      <AppBar name="acme" logo={logo} />
      <WindowBar
        logo={logo}
        addLabel="Open a project"
        value="shop"
        tabs={[{ id: 'shop', label: 'shop' }]}
      />
    </div>
  )
}
