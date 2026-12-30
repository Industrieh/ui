import * as React from 'react'

import { giveFocus, holdsFocus } from './focus'
import { useValue } from './use-value'

interface FoldState {
  open: boolean | undefined
  defaultOpen: boolean | undefined
  onOpenChange: ((open: boolean) => void) | undefined
}

export interface Fold {
  isOpen: boolean
  /** Goes on the button. */
  button: Pick<
    React.ComponentProps<'button'>,
    'ref' | 'aria-expanded' | 'aria-controls' | 'onClick'
  >
  /** Goes on what it opens. */
  body: Pick<React.ComponentProps<'div'>, 'ref' | 'id' | 'hidden'>
}

/**
 * What opens and closes in its place, under its button. Closed, it stays in the page, hidden: a field
 * that it holds keeps what was typed.
 */
export function useFold({ open, defaultOpen = false, onOpenChange }: FoldState): Fold {
  const [isOpen, setOpen] = useValue(open, defaultOpen, onOpenChange)
  const id = React.useId()
  const button = React.useRef<HTMLButtonElement>(null)
  const body = React.useRef<HTMLDivElement>(null)
  // Closed from its own content, or by the app: what is hidden cannot keep the focus.
  React.useLayoutEffect(() => {
    if (!isOpen && body.current && holdsFocus(body.current)) giveFocus(button.current)
  }, [isOpen])
  return {
    isOpen,
    button: {
      ref: button,
      'aria-expanded': isOpen,
      'aria-controls': id,
      onClick: () => setOpen(!isOpen),
    },
    body: { ref: body, id, hidden: !isOpen },
  }
}
