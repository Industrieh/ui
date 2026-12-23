import * as React from 'react'

export interface SectionProps {
  /** A small title at the top of the part. */
  title?: React.ReactNode
  /** The content of the part. */
  children: React.ReactNode
}

/** A part of a flush box, separated by a line. */
export function Section({ title, children }: SectionProps): React.JSX.Element {
  return (
    <section className="ih-section">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  )
}
