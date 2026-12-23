import type { ReactNode } from 'react'

import { rich } from './rich'

/** A titled part of a page of the site. */
export function Part({
  id,
  title,
  intro,
  children,
}: {
  /** To jump to it from a link. */
  id?: string
  title: string
  /** `code` between backticks. */
  intro?: string
  children?: ReactNode
}) {
  return (
    <section id={id} className="flex min-w-0 scroll-mt-6 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {intro && <p className="max-w-[70ch] text-muted">{rich(intro)}</p>}
      </div>
      {children}
    </section>
  )
}
