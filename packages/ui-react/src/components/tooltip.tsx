import * as React from 'react'
import { Focusable, Tooltip as AriaTooltip, TooltipTrigger } from 'react-aria-components'

import { AboveContext } from '../lib/above'
import { Kbd } from './kbd'

export interface TooltipProps {
  /** A few words. Never the only way to learn something important. */
  text: string
  /** The key that does the same thing. */
  shortcut?: string
  /** Where it opens. It moves to the other side when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** A single focusable element: a Button, a link. */
  children: React.ComponentProps<typeof Focusable>['children']
}

/** What a button without text does, on hover and focus. */
export function Tooltip({
  text,
  shortcut,
  side = 'top',
  children,
}: TooltipProps): React.JSX.Element {
  const above = React.useContext(AboveContext)
  return (
    // It stays a moment after the pointer leaves, long enough to reach the text and read it zoomed in.
    <TooltipTrigger delay={500} closeDelay={200}>
      {/* Not `Pressable`: it keeps Enter and Space for itself, and the button would not answer. */}
      <Focusable>{children}</Focusable>
      <AriaTooltip
        offset={6}
        placement={side}
        UNSTABLE_portalContainer={above ?? undefined}
        className="ih-root ih-tip"
      >
        {text}
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </AriaTooltip>
    </TooltipTrigger>
  )
}
