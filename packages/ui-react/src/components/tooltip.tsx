import * as React from 'react'
import { Tooltip as AriaTooltip, TooltipTrigger } from 'react-aria-components'

import { Kbd } from './kbd'
import { Pressable } from './pressable'

export interface TooltipProps {
  /** A few words. Never the only way to learn something important. */
  text: string
  /** The key that does the same thing. */
  shortcut?: string
  /** Where it opens. It moves to the other side when there is no room. */
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** A single focusable element: a Button, a link. */
  children: React.ComponentProps<typeof Pressable>['children']
}

/** The name of a button without text, on hover and focus. */
export function Tooltip({
  text,
  shortcut,
  side = 'top',
  children,
}: TooltipProps): React.JSX.Element {
  return (
    // It stays a moment after the pointer leaves, long enough to reach the text and read it zoomed in.
    <TooltipTrigger delay={500} closeDelay={200}>
      <Pressable>{children}</Pressable>
      <AriaTooltip offset={6} placement={side} className="ih-root ih-tip">
        {text}
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </AriaTooltip>
    </TooltipTrigger>
  )
}
