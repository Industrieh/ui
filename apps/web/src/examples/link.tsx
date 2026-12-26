import { Link } from '@industrieh/ui-react'

export default function LinkExample() {
  return (
    <p className="max-w-[60ch]">
      The release needs a green build. When it fails, read the{' '}
      <Link href="#/components/link">logs of the last run</Link>, then start it again.
    </p>
  )
}
