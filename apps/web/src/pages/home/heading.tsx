import type { ReactNode } from 'react'

/** A title and a sentence above a part of the home page. */
export function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex max-w-[62ch] flex-col gap-2">
      <h2 className="text-2xl font-semibold text-balance">{title}</h2>
      <p className="text-muted">{children}</p>
    </div>
  )
}
