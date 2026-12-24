import * as React from 'react'

import { hasContent } from '../lib/has-content'

export interface SettingProps {
  /** What it sets. */
  title: string
  /** What it changes, in one sentence. */
  hint?: React.ReactNode
  /** The control, on the right. */
  children: React.ReactNode
}

/** A settings row: what it is on the left, the control on the right. Goes in a flush Box. */
export function Setting({ title, hint, children }: SettingProps): React.JSX.Element {
  return (
    <div className="ih-set">
      <div className="ih-set__text">
        <div>{title}</div>
        {hasContent(hint) && <p>{hint}</p>}
      </div>
      <div className="ih-set__control">{children}</div>
    </div>
  )
}
