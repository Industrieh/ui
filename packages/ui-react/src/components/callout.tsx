import * as React from 'react'

import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { useLabels } from '../lib/labels'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface CalloutProps {
  /**
   * `info`: a note or a tip. `warn`: a trap to avoid. `danger`: what breaks, or cannot be undone. A tip
   * is not green: green says that something is done.
   */
  tone?: Exclude<Tone, 'ok' | 'muted'>
  /** What it is about, in a few words. */
  title?: React.ReactNode
  /** The aside itself: a sentence, or bare tags, as in a Prose, and components. */
  children: React.ReactNode
}

/** An aside in a text to read: a note, a trap. It was there from the start: nothing is announced. */
export function Callout({ tone = 'info', title, children }: CalloutProps): React.JSX.Element {
  const labels = useLabels()
  const words = { info: labels.note, warn: labels.warning, danger: labels.danger }
  return (
    <div role="note" className={cx('ih-callout', `ih-fill-${tone}`)}>
      <span className={cx('ih-callout__icon', `ih-${tone}`)}>
        <Icon name={toneIcon[tone]} label={words[tone]} />
      </span>
      <div className="ih-callout__body">
        {hasContent(title) && <p className={cx('ih-callout__title', `ih-${tone}`)}>{title}</p>}
        <div className="ih-prose ih-callout__text">{children}</div>
      </div>
    </div>
  )
}
