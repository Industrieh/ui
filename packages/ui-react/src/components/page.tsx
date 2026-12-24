import * as React from 'react'

import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { LevelContext } from '../lib/level'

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

/** Set by a Page for what it holds. */
const InPage = React.createContext(false)

/** The page body: width, margins, title and main action. */
export function Page({ title, note, wide, action, children }: PageProps): React.JSX.Element {
  // A document has one `<main>` and one `<h1>`: a page shown inside another, in a demo, has neither.
  const inside = React.useContext(InPage)
  const Body = inside ? 'div' : 'main'
  const Title = inside ? 'h2' : 'h1'
  return (
    <Body className={cx('ih-page', wide && 'ih-page--wide')}>
      {title && (
        <div className="ih-page__head">
          <div className="ih-page__title">
            <Title>{title}</Title>
            {hasContent(note) && <span className="ih-muted">{note}</span>}
          </div>
          {hasContent(action) && <div className="ih-page__actions">{action}</div>}
        </div>
      )}
      <InPage value>
        <LevelContext value={inside ? 2 : 1}>{children}</LevelContext>
      </InPage>
    </Body>
  )
}
