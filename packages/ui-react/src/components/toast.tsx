import * as React from 'react'

import { useAnnounceContent } from '../lib/announce'
import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { useReturnFocus } from '../lib/return-focus'
import { toneIcon, useToneLabel } from '../lib/tone'
import { Button } from './button'
import { Icon } from './icon'

export interface ToastProps {
  /** What was just done, in one sentence. Screen readers read it when it appears. */
  children: React.ReactNode
  /** Sets the icon. With `danger`, screen readers stop what they are reading to say it. */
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
  /**
   * In milliseconds, before it closes: at least 5 seconds, and 20 with an `action`, for whoever needs
   * time to reach it. Hover, focus and leaving the window pause it. Without it, the message stays:
   * better when the action exists nowhere else.
   */
  duration?: number
  /** Placed in the page instead of floating at the bottom. */
  inline?: boolean
}

/** The shortest `duration`: the time to read a message, and the time to reach its button. */
const TO_READ = 5000,
  TO_ACT = 20_000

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
  const toneLabel = useToneLabel()
  const [held, hold] = React.useState(false)
  const [away, leave] = React.useState(false)
  const close = React.useEffectEvent(onClose)
  const time = duration && Math.max(duration, action ? TO_ACT : TO_READ)
  const id = React.useId()
  const message = React.useRef<HTMLSpanElement>(null)
  const back = useReturnFocus()
  useAnnounceContent([message], { urgent: tone === 'danger', also: action?.label })
  React.useEffect(() => {
    const look = () => leave(!document.hasFocus())
    addEventListener('blur', look)
    addEventListener('focus', look)
    return () => {
      removeEventListener('blur', look)
      removeEventListener('focus', look)
    }
  }, [])
  React.useEffect(() => {
    if (!time || held || away) return
    const t = setTimeout(() => close(), time)
    return () => clearTimeout(t)
    // A new message starts the full duration again.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [time, held, away, children])
  return (
    <div
      role="region"
      aria-labelledby={id}
      className={cx('ih-toast', inline && 'ih-toast--inline')}
      onPointerEnter={() => hold(true)}
      onPointerLeave={() => hold(false)}
      onFocus={(e) => {
        hold(true)
        back.onFocus(e)
      }}
      onBlur={() => {
        hold(false)
        back.onBlur()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        onClose()
      }}
    >
      <span className={`ih-${tone}`}>
        <Icon name={toneIcon[tone]} label={toneLabel(tone)} />
      </span>
      <span ref={message} id={id} className="ih-toast__text">
        {children}
      </span>
      {action && (
        <Button variant="ghost" size="small" className="ih-toast__action" onClick={action.onSelect}>
          {action.label}
        </Button>
      )}
      <Button variant="ghost" size="small" icon="close" label={labels.close} onClick={onClose} />
    </div>
  )
}
