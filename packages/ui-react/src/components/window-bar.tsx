import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { Icon } from './icon'
import { Logo } from './logo'

export interface WindowTab {
  id: string
  label: string
  /** Hover text: a path, for example. */
  title?: string
  /** Nothing when all is well. */
  state?: 'busy' | 'error'
}
export interface WindowBarProps {
  tabs: WindowTab[]
  /** null: the launch screen. */
  value: string | null
  onSelect?: (id: string) => void
  onClose?: (id: string) => void
  onAdd?: () => void
  /** The verb and the object: "Open a project". */
  addLabel: string
  /** macOS: leaves room for the three window buttons. */
  lights?: boolean
  /** On the right: the settings. */
  children?: React.ReactNode
}

/** The bar of a desktop app: the skull, one tab per open project, the settings. It drags the window. */
export function WindowBar({
  tabs,
  value,
  onSelect,
  onClose,
  onAdd,
  addLabel,
  lights,
  children,
}: WindowBarProps): React.JSX.Element {
  const labels = useLabels()
  return (
    <div
      className={cx('ih-window__bar', lights && 'ih-window__bar--lights')}
      data-tauri-drag-region=""
    >
      <Logo size={19} />
      <nav aria-label={labels.opened}>
        {tabs.map((t) => (
          <span
            key={t.id}
            className={cx('ih-wtab', t.id === value && 'ih-wtab--on')}
            onAuxClick={(e) => {
              if (e.button === 1) onClose?.(t.id)
            }}
          >
            <button
              type="button"
              title={t.title}
              aria-current={t.id === value ? 'page' : undefined}
              onClick={() => onSelect?.(t.id)}
            >
              {t.state === 'busy' && (
                <span className="ih-spin">
                  <Icon name="refresh" size={14} label={labels.running} />
                </span>
              )}
              {t.state === 'error' && (
                <span className="ih-danger">
                  <Icon name="error" size={14} label={labels.failed} />
                </span>
              )}
              <span className="ih-wtab__name">{t.label}</span>
            </button>
            {onClose && (
              <button
                type="button"
                className="ih-wtab__close"
                aria-label={`${labels.close} ${t.label}`}
                onClick={() => onClose(t.id)}
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </span>
        ))}
        <span className={cx('ih-wtab', value === null && 'ih-wtab--on')}>
          <button
            type="button"
            aria-label={addLabel}
            title={addLabel}
            aria-current={value === null ? 'page' : undefined}
            onClick={onAdd}
          >
            <Icon name="plus" />
            {value === null && addLabel}
          </button>
        </span>
      </nav>
      <div className="ih-window__end">{children}</div>
    </div>
  )
}
