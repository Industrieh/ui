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
      /** The name of the page. */
      label: string
      /** The current value: everything can be read without opening. */
      value?: React.ReactNode
    }[]
  }[]
  /** The id of the current page. The app holds it. */
  value: string
  /** The id of the page that was clicked. */
  onSelect: (id: string) => void
}

/** The table of contents of a settings page, on the left. */
export function SideNav({ label, groups, value, onSelect }: SideNavProps): React.JSX.Element {
  return (
    <nav className="ih-side" aria-label={label}>
      {groups.map((g, i) => (
        <div key={g.title ?? i}>
          {g.title && <h2>{g.title}</h2>}
          {g.items.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={t.id === value ? 'page' : undefined}
              onClick={() => onSelect(t.id)}
            >
              <span>{t.label}</span>
              {t.value !== undefined && <span className="ih-side__value">{t.value}</span>}
            </button>
          ))}
        </div>
      ))}
    </nav>
  )
}
