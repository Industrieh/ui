import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { toneIcon } from '../lib/tone'
import { Button } from './button'
import { Icon } from './icon'

export interface ToastProps {
  /** What was just done, in one sentence. */
  children: React.ReactNode
  /** Sets the icon. Screen readers read `danger` right away. */
  tone?: 'ok' | 'warn' | 'danger'
  /** Most often "Undo". */
  action?: {
    /** The text of the button. */
    label: string
    /** Does it, and most often closes the toast. */
    onSelect: () => void
  }
  /** The close button, or the end of `duration`. Stop rendering the toast here. */
  onClose: () => void
  /** In milliseconds, before it closes. Hover and focus pause it. Without it, the message stays. */
  duration?: number
  /** Placed in the page instead of floating at the bottom. */
  inline?: boolean
}

/** Confirms what was just done and lets you undo it. */
export function Toast({
  children,
  tone = 'ok',
  action,
  onClose,
  duration,
  inline,
}: ToastProps): React.JSX.Element {
  const labels = useLabels()
  const [held, hold] = React.useState(false)
  const close = React.useEffectEvent(onClose)
  React.useEffect(() => {
    if (!duration || held) return
    const t = setTimeout(() => close(), duration)
    return () => clearTimeout(t)
    // A new message starts the full duration again.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [duration, held, children])
  return (
    <div
      className={cx('ih-toast', inline && 'ih-toast--inline')}
      role={tone === 'danger' ? 'alert' : 'status'}
      onPointerEnter={() => hold(true)}
      onPointerLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={() => hold(false)}
    >
      <span className={`ih-${tone}`}>
        <Icon name={toneIcon[tone]} />
      </span>
      <span className="ih-toast__text">{children}</span>
      {action && (
        <Button variant="ghost" size="small" className="ih-toast__action" onClick={action.onSelect}>
          {action.label}
        </Button>
      )}
      <Button variant="ghost" size="small" icon="close" label={labels.close} onClick={onClose} />
    </div>
  )
}
