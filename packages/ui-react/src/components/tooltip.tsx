import * as React from 'react'
import { Tooltip as AriaTooltip, TooltipTrigger } from 'react-aria-components'

import { Kbd } from './kbd'
import { Pressable } from './pressable'

export interface TooltipProps {
  /** Quelques mots. Jamais la seule façon d'apprendre quelque chose d'important. */
  text: string
  /** La touche qui fait la même chose. */
  shortcut?: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  /** Un seul élément qui prend le focus : un Button, un lien. */
  children: React.ComponentProps<typeof Pressable>['children']
}

/** Le nom d'un bouton sans texte, au survol et au focus. */
export function Tooltip({
  text,
  shortcut,
  side = 'top',
  children,
}: TooltipProps): React.JSX.Element {
  return (
    <TooltipTrigger delay={500} closeDelay={0}>
      <Pressable>{children}</Pressable>
      <AriaTooltip offset={6} placement={side} className="ih-root ih-tip">
        {text}
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </AriaTooltip>
    </TooltipTrigger>
  )
}
