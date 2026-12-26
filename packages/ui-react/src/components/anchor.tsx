import * as React from 'react'

import { useSectionLink } from '../lib/sections'
import { Link } from './link'

interface AnchorProps {
  /** The id of the title that holds it. */
  id: string
  children: React.ReactNode
}

/** Internal: the words of a title, as the link to its place. */
export function Anchor({ id, children }: AnchorProps): React.JSX.Element {
  const linkTo = useSectionLink()
  return (
    <Link className="ih-anchor" {...linkTo(id)}>
      {children}
      <span aria-hidden className="ih-anchor__mark">
        #
      </span>
    </Link>
  )
}
