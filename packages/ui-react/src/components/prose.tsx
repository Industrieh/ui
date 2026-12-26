import * as React from 'react'

import { hasContent } from '../lib/has-content'
import { SectionContext, useSectionLink } from '../lib/sections'
import { Link } from './link'

export interface ProseProps {
  /**
   * The text, in bare tags: `<h1>`, `<p>`, `<ul>`. What Markdown gives goes in as it is. A component
   * keeps its own look there.
   */
  children: React.ReactNode
  /** On the right of the text when there is room, above it otherwise: a TableOfContents. */
  aside?: React.ReactNode
  /**
   * The address of a part of the page, from the `id` of its title. By default `#id`: give it when the
   * router of the app keeps its own addresses after the `#`.
   */
  hrefOf?: (id: string) => string
}

/** A text to read: a page of docs, a guide. Its lines stay short enough to be followed. */
export function Prose({ children, aside, hrefOf }: ProseProps): React.JSX.Element {
  const above = React.useContext(SectionContext)
  return (
    <SectionContext value={hrefOf ?? above}>
      <div className="ih-prose-page">
        {hasContent(aside) && <div className="ih-prose-page__aside">{aside}</div>}
        <div className="ih-prose">{children}</div>
      </div>
    </SectionContext>
  )
}

export interface HeadingProps {
  /** Its address in the page. Keep it when the words change: links lead there. */
  id: string
  /** 2 for a part of the page, 3 for a part of that part. */
  level?: 2 | 3 | 4
  /** The words of the title. */
  children: React.ReactNode
}

/** A title of a Prose that is also the link to its place, for a reader to share. */
export function Heading({ id, level = 2, children }: HeadingProps): React.JSX.Element {
  const Title = `h${level}` as const
  const linkTo = useSectionLink()
  return (
    // No class of ours on the title: it has the look of any title of the text.
    <Title id={id}>
      <Link className="ih-anchor" {...linkTo(id)}>
        {children}
        <span aria-hidden className="ih-anchor__mark">
          #
        </span>
      </Link>
    </Title>
  )
}
