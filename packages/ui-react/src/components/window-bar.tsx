import * as React from 'react'

import { cx } from '../lib/cx'
import { useKeptFocus } from '../lib/focus'
import { revealFocused, useCurrentInView } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Brand } from './brand'
import { Icon } from './icon'
import { SkipLink } from './skip-link'

/** An open project, as a tab of the window. */
export interface WindowTab {
  /** Given to `onSelect` and `onClose`. */
  id: string
  /** The name of the project. */
  label: string
  /** Hover text: a path, for example. */
  title?: string
  /** `busy`: something is running. `error`: it failed. Nothing when all is well. */
  state?: 'busy' | 'error'
}

export interface WindowBarProps {
  /** The open projects, in display order. */
  tabs: WindowTab[]
  /** The id of the current tab. `null`: the launch screen. */
  value: string | null
  /** The id of the tab that was clicked. */
  onSelect?: (id: string) => void
  /** The id of the tab to close, from its button or a middle click. Without it, tabs cannot be closed. */
  onClose?: (id: string) => void
  /** The plus button was clicked. */
  onAdd?: () => void
  /** The verb and the object: "Open a project". */
  addLabel: string
  /**
   * Another logo in place of the skull, an `<svg>` or an `<img>`: it takes the height of the skull.
   * Describe it with `alt` or `aria-label`. `null`: no logo.
   */
  logo?: React.ReactNode
  /** macOS: leaves room for the three window buttons. */
  lights?: boolean
  /** On the right: the settings. */
  children?: React.ReactNode
}

/** The bar of a desktop app: the logo, one tab per open project, the settings. It drags the window. */
export function WindowBar({
  tabs,
  value,
  onSelect,
  onClose,
  onAdd,
  addLabel,
  logo,
  lights,
  children,
}: WindowBarProps): React.JSX.Element {
  const labels = useLabels()
  const row = React.useRef<HTMLElement>(null)
  const launching = value === null
  // The button that adds a project is the last item of the row, and the launch screen is its page.
  useCurrentInView(row, launching ? tabs.length : tabs.findIndex((tab) => tab.id === value))
  // A tab leaves with its close button. The next one takes the focus or, without any, the plus button.
  const keepFocus = useKeptFocus(
    tabs.map((tab) => tab.id),
    (_, place) => row.current?.children[Math.max(0, place)]?.querySelector('button'),
  )
  return (
    <div
      className={cx('ih-window__bar', lights && 'ih-window__bar--lights')}
      data-tauri-drag-region=""
    >
      <SkipLink />
      <Brand size={19} logo={logo} />
      <nav ref={row} aria-label={labels.opened} onFocus={revealFocused}>
        {tabs.map(({ id, label, title, state }) => (
          <span
            key={id}
            {...keepFocus(id)}
            className={cx('ih-wtab', id === value && 'ih-wtab--on')}
            onAuxClick={(e) => {
              // The middle button of the mouse, as in a browser.
              if (e.button === 1) onClose?.(id)
            }}
          >
            <button
              type="button"
              title={title}
              aria-current={id === value ? 'page' : undefined}
              onClick={() => onSelect?.(id)}
            >
              {state === 'busy' && (
                <span className="ih-spin">
                  <Icon name="refresh" size={14} label={labels.running} />
                </span>
              )}
              {state === 'error' && (
                <span className="ih-danger">
                  <Icon name="error" size={14} label={labels.failed} />
                </span>
              )}
              <span className="ih-wtab__name">{label}</span>
            </button>
            {onClose && (
              <button
                type="button"
                className="ih-wtab__close"
                aria-label={`${labels.close} ${label}`}
                onClick={() => onClose(id)}
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </span>
        ))}
        <span className={cx('ih-wtab', launching && 'ih-wtab--on')}>
          <button
            type="button"
            aria-label={addLabel}
            title={addLabel}
            aria-current={launching ? 'page' : undefined}
            onClick={() => onAdd?.()}
          >
            <Icon name="plus" />
            {launching && addLabel}
          </button>
        </span>
      </nav>
      <div className="ih-window__end">{children}</div>
    </div>
  )
}
