import * as React from 'react'

import { cx } from '../lib/cx'

export interface PageProps {
  /** Empty: the page sets its own title (Launch, settings). */
  title: string
  /** Right of the title, in gray: a path, a date. */
  note?: React.ReactNode
  /** Workspace: full width, and the content fills the height. */
  wide?: boolean
  /** Right of the title: the main action, only one. */
  action?: React.ReactNode
  /** The content, boxes most of the time. */
  children: React.ReactNode
}

/** The page body: width, margins, title and main action. */
export function Page({ title, note, wide, action, children }: PageProps): React.JSX.Element {
  return (
    <main className={cx('ih-page', wide && 'ih-page--wide')}>
      {title && (
        <div className="ih-page__head">
          <div className="ih-page__title">
            <h1>{title}</h1>
            {note && <span className="ih-muted">{note}</span>}
          </div>
          {action && <div className="ih-page__actions">{action}</div>}
        </div>
      )}
      {children}
    </main>
  )
}
