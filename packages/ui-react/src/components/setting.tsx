import * as React from 'react'

export interface SettingProps {
  title: string
  hint?: React.ReactNode
  /** Le contrôle, à droite. */
  children: React.ReactNode
}

/** Une ligne de réglage : ce que c'est à gauche, le contrôle à droite. Dans une Box flush. */
export function Setting({ title, hint, children }: SettingProps): React.JSX.Element {
  return (
    <div className="ih-set">
      <div className="ih-set__text">
        <div>{title}</div>
        {hint && <p>{hint}</p>}
      </div>
      <div className="ih-set__control">{children}</div>
    </div>
  )
}
