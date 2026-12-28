import * as React from 'react'

import { useLabels } from '../lib/labels'
import { Icon } from './icon'
import { LinkOrButton } from './link-or-button'

export interface StepNavProps {
  /** What the steps lead to, for screen readers: "Create a project". */
  label: string
  /** Three to five steps, in order. Their numbers come by themselves. */
  items: {
    /** The name of the step, in one word or two. Unique in the list. */
    label: string
    /** It is done: a check mark takes the place of its number. */
    done?: boolean
    /** The step being shown. */
    current?: boolean
    /** Where the step is. Without it, nor `onSelect`, the step cannot be opened yet. */
    href?: string
    /** Called on click, on top of following `href`. Without an address, the step is a button. */
    onSelect?: () => void
  }[]
}

/** The steps of a task: the ones that are done, the current one, and what is left. */
export function StepNav({ label, items }: StepNavProps): React.JSX.Element {
  const labels = useLabels()
  return (
    <nav className="ih-stepnav" aria-label={label}>
      <ol>
        {items.map(({ label: name, done, current, href, onSelect }) => {
          const content = (
            <>
              {/* The number comes from the style. */}
              <span className="ih-stepnav__mark">{done && <Icon name="check" size={14} />}</span>
              <span className="ih-stepnav__name">
                {name}
                {done && <span className="ih-hidden">, {labels.done}</span>}
              </span>
            </>
          )
          const step = current ? 'step' : undefined
          return (
            <li key={name}>
              {href || onSelect ? (
                <LinkOrButton
                  href={href || undefined}
                  className="ih-stepnav__item"
                  current={step}
                  onSelect={onSelect}
                >
                  {content}
                </LinkOrButton>
              ) : (
                <span className="ih-stepnav__item" aria-current={step}>
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
