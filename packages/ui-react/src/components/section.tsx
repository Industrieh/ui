import * as React from 'react'

export interface SectionProps {
  title?: React.ReactNode
  children: React.ReactNode
}

/** Une partie d'un bloc flush, séparée par un trait. */
export function Section({ title, children }: SectionProps): React.JSX.Element {
  return (
    <section className="ih-section">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  )
}
