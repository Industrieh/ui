import * as React from 'react'

import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { OffContext } from '../lib/off'
import { Reason } from './reason'

export interface SettingProps {
  /** What it sets. */
  title: string
  /** What it changes, in one sentence. */
  hint?: React.ReactNode
  /**
   * Why it does not apply now: "Only for a site that is online". It turns its control off, whatever it is, and
   * is written below the title. The choice that was made stays in sight.
   */
  disabled?: string
  /** The control, on the right. */
  children: React.ReactNode
}

/** A settings row: what it is on the left, the control on the right. Goes in a flush Box. */
export function Setting({ title, hint, disabled, children }: SettingProps): React.JSX.Element {
  const id = React.useId()
  return (
    <div className={cx('ih-set', disabled && 'ih-set--off')}>
      <div className="ih-set__text">
        <div>{title}</div>
        {hasContent(hint) && <p>{hint}</p>}
        {disabled && <Reason id={id}>{disabled}</Reason>}
      </div>
      {/* The browser turns off every button and every field of a `<fieldset>`. The title names it. */}
      <fieldset role="presentation" disabled={!!disabled} className="ih-set__control">
        <OffContext value={disabled ? id : undefined}>{children}</OffContext>
      </fieldset>
    </div>
  )
}
