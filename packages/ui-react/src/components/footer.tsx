import * as React from 'react'

import { hasContent } from '../lib/has-content'
import { Link } from './link'

export interface FooterProps {
  /** On the left: the license, whose site it is. One or two sentences. */
  children?: React.ReactNode
  /** On the right, in display order. */
  links?: {
    /** Where it leads, in one to three words. Unique in the footer. */
    label: string
    /** Its address: a page of the app, or another site. */
    href: string
  }[]
}

/** The end of every page of a site: a word on the left, a few links on the right. */
export function Footer({ children, links }: FooterProps): React.JSX.Element {
  return (
    <footer className="ih-footer">
      {hasContent(children) && <div className="ih-footer__text">{children}</div>}
      {links && links.length > 0 && (
        <ul role="list" className="ih-footer__links">
          {links.map(({ label, href }) => (
            <li key={label}>
              <Link href={href} className="ih-footer__link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </footer>
  )
}
