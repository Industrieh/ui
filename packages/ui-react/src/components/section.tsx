import * as React from 'react'

import { useHeading } from '../lib/level'

export interface SectionProps {
  /** A small title at the top of the part. */
  title?: React.ReactNode
  /** The content of the part. */
  children: React.ReactNode
}

/** A part of a flush box, separated by a line. */
export function Section({ title, children }: SectionProps): React.JSX.Element {
  const { Heading } = useHeading()
  return (
    <section className="ih-section">
      {title && <Heading>{title}</Heading>}
      {children}
    </section>
  )
}
