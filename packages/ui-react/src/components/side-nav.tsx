import * as React from 'react'

import { hasContent } from '../lib/has-content'
import { LinkOrButton } from './link-or-button'

export interface SideNavProps {
  /** The name of the menu, for screen readers. */
  label: string
  /** The parts of the menu, in display order. */
  groups: {
    /** Above the group, in gray. */
    title?: string
    /** The pages of the group. */
    items: {
      /** Given to `onSelect`. */
      id: string
      /** The address of the page: makes it a link, which opens in a new tab with a middle click. */
      href?: string
      /** The name of the page. */
      label: string
      /** The current value: everything can be read without opening. */
      value?: React.ReactNode
    }[]
  }[]
  /** The id of the current page. The app holds it. */
  value: string
  /** The id of the page that was clicked. Not needed when every page has an `href`. */
  onSelect?: (id: string) => void
}

/** The table of contents of a settings page, on the left. */
export function SideNav({ label, groups, value, onSelect }: SideNavProps): React.JSX.Element {
  const baseId = React.useId()
  return (
    <nav className="ih-side" aria-label={label}>
      {groups.map(({ title, items }, i) => {
        const titleId = title ? `${baseId}-${i}` : undefined
        return (
          <div key={title || i}>
            {/* Not a heading: the ones of the page start with its title. It names the list. */}
            {title && (
              <p id={titleId} className="ih-side__title">
                {title}
              </p>
            )}
            <ul role="list" aria-labelledby={titleId}>
              {items.map((item) => (
                <li key={item.id}>
                  <LinkOrButton
                    className="ih-side__item"
                    href={item.href}
                    current={item.id === value}
                    onSelect={() => onSelect?.(item.id)}
                  >
                    <span>{item.label}</span>
                    {hasContent(item.value) && <span className="ih-side__value">{item.value}</span>}
                  </LinkOrButton>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}
