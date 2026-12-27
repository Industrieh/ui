import * as React from 'react'

import { giveFocus } from '../lib/focus'
import { hasContent } from '../lib/has-content'
import { revealCurrent, revealFocused } from '../lib/in-view'
import { Fold } from './fold'
import { Icon } from './icon'
import { LinkOrButton } from './link-or-button'

export interface SideNavProps {
  /** The name of the menu, for screen readers. On a phone, it shows when no page is the current one. */
  label: string
  /** The parts of the menu, in display order. */
  groups: {
    /** Above the group, in gray. Unique in the menu. */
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

/** The pages of a settings screen or of a guide, on the left. On a phone, a box to open above them. */
export function SideNav({ label, groups, value, onSelect }: SideNavProps): React.JSX.Element {
  const baseId = React.useId()
  const [open, setOpen] = React.useState(false)
  const button = React.useRef<HTMLButtonElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const current = groups.flatMap(({ items }) => items).find((item) => item.id === value)?.label

  React.useEffect(() => {
    if (open) revealCurrent(list.current)
  }, [open])

  const close = () => {
    if (!open) return
    // The page that was pressed goes away with the list. An app that moves the reader does it after.
    giveFocus(button.current)
    setOpen(false)
  }

  return (
    <nav className="ih-side" aria-label={label}>
      <Fold
        ref={button}
        id={baseId}
        open={open}
        onToggle={() => setOpen(!open)}
        name={
          <>
            <Icon name="menu" />
            <span>
              {current || label}
              {current && <span className="ih-hidden">, {label}</span>}
            </span>
          </>
        }
      >
        <div
          ref={list}
          id={baseId}
          className="ih-fold__list ih-side__groups"
          onFocus={revealFocused}
        >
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
                        onLeave={close}
                      >
                        <span>{item.label}</span>
                        {hasContent(item.value) && (
                          <span className="ih-side__value">{item.value}</span>
                        )}
                      </LinkOrButton>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </Fold>
    </nav>
  )
}
