import * as React from 'react'

export interface SideNavProps {
  label: string
  groups: {
    title?: string
    items: {
      id: string
      label: string
      /** The current value: everything can be read without opening. */ value?: React.ReactNode
    }[]
  }[]
  value: string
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
