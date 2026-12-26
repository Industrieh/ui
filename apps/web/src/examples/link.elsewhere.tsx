import { Icon, Link } from '@industrieh/ui-react'

export default function LinkElsewhereExample() {
  return (
    <p className="max-w-[60ch]">
      The code is on{' '}
      <Link href="https://github.com/Industrieh/ui" target="_blank" rel="noreferrer">
        GitHub <Icon name="external" size={12} label="in a new tab" />
      </Link>
      , with every version since the first one.
    </p>
  )
}
