import * as React from 'react'

import { useLabels } from '../lib/labels'
import { Button } from './button'
import { Icon } from './icon'

export interface PagerPage {
  /** The title of the page, as it is written on it. */
  title: string
  /** Its address. */
  href: string
}

export interface PagerProps {
  /** The page before this one. Left out on the first one. */
  previous?: PagerPage
  /** The page after this one. Left out on the last one. */
  next?: PagerPage
  /** Its name, for screen readers. By default "Previous and next pages", in the language of the app. */
  label?: string
}

/** The way to the page before and to the page after, at the end of a page to read. */
export function Pager({ previous, next, label }: PagerProps): React.JSX.Element | null {
  const labels = useLabels()
  if (!previous && !next) return null
  return (
    <nav className="ih-pager" aria-label={label ?? labels.pager}>
      {previous && (
        <Button
          href={previous.href}
          rel="prev"
          icon="chevron-left"
          className="ih-pager__link"
          label={`${previous.title}, ${labels.previousPage}`}
        >
          {previous.title}
        </Button>
      )}
      {next && (
        <Button
          href={next.href}
          rel="next"
          className="ih-pager__link ih-pager__link--next"
          label={`${next.title}, ${labels.nextPage}`}
        >
          {next.title}
          <Icon name="chevron-right" />
        </Button>
      )}
    </nav>
  )
}
