import * as React from 'react'

import { showDialog } from './dialogs'
import { giveFocus, noteOpener, useReturnFocus } from './focus'

interface Modal {
  open: boolean
  /** Escape asks, and the app decides. */
  onClose: () => void
  /** What gets the focus once it is open. */
  first: () => Element | null | undefined
  /** It gets it quietly: the list of a Combobox does not open with the dialog. */
  isQuiet?: boolean
}

/**
 * What a `<dialog>` that blocks the page does: it opens above everything, takes the focus, and gives it
 * back. What this returns goes on the `<dialog>`.
 */
export function useModal(
  dialog: React.RefObject<HTMLDialogElement | null>,
  { open, onClose, first, isQuiet }: Modal,
): Pick<React.ComponentProps<'dialog'>, 'onFocus' | 'onCancel' | 'onClose'> {
  const giveFirst = React.useEffectEvent(() => giveFocus(first(), !isQuiet))
  React.useLayoutEffect(() => {
    const element = dialog.current
    if (!element || !open) return
    noteOpener(element)
    const close = showDialog(element)
    giveFirst()
    // Even when the app stops rendering it: nothing behind it takes the focus until it is closed.
    return close
  }, [dialog, open])
  // After the effect above, which closes it. The browser gives the focus back by itself, but not when
  // it was on something that is gone since: the row of a menu, a card that moved.
  const { onFocus } = useReturnFocus(open)

  return {
    // Without `onBlur`: a click on its text takes the focus from its buttons, and nobody left.
    onFocus,
    onCancel: (e) => {
      // A field for files has a `cancel` of its own, which comes through here.
      if (e.target !== e.currentTarget) return
      e.preventDefault()
      onClose()
    },
    // A second Escape closes it whatever the app says: it is told.
    onClose: () => {
      if (open && dialog.current?.open === false) onClose()
    },
  }
}
