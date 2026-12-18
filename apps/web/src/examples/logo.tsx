import { Logo } from '@industrieh/ui-react'

export default function LogoExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Logo size={64} />
      <Logo name="atlas" />
    </div>
  )
}
