import * as React from 'react'

import { hasContent } from '../lib/has-content'

export interface EmptyStateProps {
  /** What is missing: "No tickets yet". */
  title: string
  /** The first thing to do, as a Button. */
  action?: React.ReactNode
  /** What will show up here, in one sentence. */
  children?: React.ReactNode
}

/** Says there is nothing yet, then what to do first. */
export function EmptyState({ title, action, children }: EmptyStateProps): React.JSX.Element {
  return (
    <div className="ih-empty">
      <strong>{title}</strong>
      {hasContent(children) && <span>{children}</span>}
      {action}
    </div>
  )
}
