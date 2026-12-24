import * as React from 'react'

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
  const base = React.useId()
  return (
    <nav className="ih-side" aria-label={label}>
      {groups.map((g, i) => (
        <div key={g.title ?? i}>
          {/* Not a heading: the ones of the page start with its title. It names the list. */}
          {g.title && (
            <p id={`${base}-${i}`} className="ih-side__title">
              {g.title}
            </p>
          )}
          <ul role="list" aria-labelledby={g.title ? `${base}-${i}` : undefined}>
            {g.items.map((t) => {
              const props = {
                className: 'ih-side__item',
                'aria-current': t.id === value ? ('page' as const) : undefined,
                onClick: () => onSelect?.(t.id),
              }
              const inner = (
                <>
                  <span>{t.label}</span>
                  {t.value !== undefined && <span className="ih-side__value">{t.value}</span>}
                </>
              )
              return (
                <li key={t.id}>
                  {t.href ? (
                    <a href={t.href} {...props}>
                      {inner}
                    </a>
                  ) : (
                    <button type="button" {...props}>
                      {inner}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
