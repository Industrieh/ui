import * as React from 'react'

export interface EmptyStateProps {
  title: string
  action?: React.ReactNode
  children?: React.ReactNode
}
export function EmptyState({ title, action, children }: EmptyStateProps): React.JSX.Element {
  return (
    <div className="ih-empty">
      <strong>{title}</strong>
      {children && <span>{children}</span>}
      {action}
    </div>
  )
}
