import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  /** Rendu dans la page, pour les aperçus. */
  inline?: boolean
}

/** Le détail d'un élément, à droite, sans quitter la page. Rien n'est bloqué derrière. */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  inline,
}: DrawerProps): React.JSX.Element | null {
  const labels = useLabels()
  const ref = React.useRef<HTMLElement>(null)
  const id = React.useId()
  React.useEffect(() => {
    if (!open || inline) return
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus()
    return () => {
      if (before?.isConnected) before.focus()
    }
  }, [open, inline])
  if (!open) return null
  return (
    <aside
      ref={ref}
      tabIndex={-1}
      aria-labelledby={id}
      className={cx('ih-drawer', inline && 'ih-drawer--inline')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      <div className="ih-box__head">
        <h2 id={id}>{title}</h2>
        <Button variant="ghost" size="small" icon="close" label={labels.close} onClick={onClose} />
      </div>
      <div className="ih-drawer__body">{children}</div>
      {footer && <div className="ih-box__foot">{footer}</div>}
    </aside>
  )
}
