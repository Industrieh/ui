import * as React from 'react'

import { useAnnounceContent } from '../lib/announce'
import { cx } from '../lib/cx'
import { holdsFocus, useReturnFocus } from '../lib/focus'
import { closeOnEscape } from '../lib/keys'
import { useLabels } from '../lib/labels'
import { clamp } from '../lib/number'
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
const TO_READ = 5000
const TO_ACT = 20_000
/** The longest, 24 days: a browser takes more, and `Infinity`, for no time at all. */
const LONGEST = 2 ** 31 - 1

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
  const messageId = React.useId()
  const toast = React.useRef<HTMLDivElement>(null)
  const message = React.useRef<HTMLSpanElement>(null)
  const returnFocus = useReturnFocus()
  useAnnounceContent([message], { urgent: tone === 'danger', also: action?.label })
  useTimer(toast, duration && clamp(duration, action ? TO_ACT : TO_READ, LONGEST), onClose)

  return (
    <div
      ref={toast}
      role="region"
      aria-labelledby={messageId}
      className={cx('ih-toast', inline && 'ih-toast--inline')}
      {...returnFocus}
      onKeyDown={(e) => closeOnEscape(e, onClose)}
    >
      <span className={`ih-${tone}`}>
        <Icon name={toneIcon[tone]} label={toneLabel(tone)} />
      </span>
      <span ref={message} id={messageId} className="ih-toast__text">
        {children}
      </span>
      <span className="ih-toast__buttons">
        {action && <Action {...action} />}
        <Button
          variant="ghost"
          size="small"
          icon="close"
          label={labels.close}
          onClick={() => onClose()}
        />
      </span>
    </div>
  )
}

/** Its button. Once pressed, it leaves alone when the toast stays, to say what was put back. */
function Action({ label, onSelect }: NonNullable<ToastProps['action']>) {
  return (
    <Button
      variant="ghost"
      size="small"
      className="ih-toast__action"
      onClick={() => onSelect()}
      {...useReturnFocus()}
    >
      {label}
    </Button>
  )
}

/**
 * Calls `end` after this time. While the reader is on the toast, with the pointer or the focus, or in
 * another window, it waits for as long again. When they leave, and with new words, it starts over.
 */
function useTimer(
  toast: React.RefObject<HTMLElement | null>,
  time: number | undefined,
  end: () => void,
): void {
  const onEnd = React.useEffectEvent(end)
  const hovered = React.useRef(false)
  React.useEffect(() => {
    const element = toast.current
    if (!element || !time) return
    let timer: ReturnType<typeof setTimeout>
    const start = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        // A toast often appears when a long task ends, and its reader went elsewhere meanwhile.
        const away = !document.hasFocus()
        if (away || hovered.current || holdsFocus(element)) start()
        else onEnd()
      }, time)
    }
    const onHover = (e: PointerEvent) => {
      hovered.current = e.type === 'pointerenter'
      start()
    }
    start()

    // Not with React: when "Undo" leaves the page with the pointer or the focus on it, React calls
    // neither `onPointerLeave` nor `onBlur`, and the toast would stay for good.
    const listening = new AbortController()
    const { signal } = listening
    element.addEventListener('pointerenter', onHover, { signal })
    element.addEventListener('pointerleave', onHover, { signal })
    element.addEventListener('focusout', start, { signal })
    window.addEventListener('focus', start, { signal })
    // The words on the page, not `children`: those can be new on every render, for the same message.
    const words = new MutationObserver(start)
    words.observe(element, { childList: true, characterData: true, subtree: true })
    return () => {
      clearTimeout(timer)
      listening.abort()
      words.disconnect()
    }
  }, [toast, time])
}
