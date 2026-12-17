import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { toneIcon } from '../lib/tone'
import { Button } from './button'
import { Icon } from './icon'

export interface ToastProps {
  children: React.ReactNode
  tone?: 'ok' | 'warn' | 'danger'
  /** Le plus souvent « Annuler ». */
  action?: { label: string; onSelect: () => void }
  onClose: () => void
  /** Durée en millisecondes. Le survol et le focus l'arrêtent. Sans elle, le message reste. */
  duration?: number
  /** Placé dans la page au lieu de flotter en bas. */
  inline?: boolean
}

/** Confirme ce qui vient d'être fait et permet de revenir en arrière. */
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
    // Un nouveau message repart pour toute la durée.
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
