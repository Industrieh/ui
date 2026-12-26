import * as React from 'react'
import {
  Popover as AriaPopover,
  PopoverContext,
  type PopoverProps,
  useSlottedContext,
} from 'react-aria-components'

import { AboveContext, keepTheme } from '../lib/above'
import { cx } from '../lib/cx'
import { useListFocus } from '../lib/focus'

interface OwnProps extends Omit<PopoverProps, 'className'> {
  className?: string
}

/**
 * Internal: what opens above the page, for Menu, Select, Combobox and DateField.
 *
 * It is rendered at the end of `<body>`, outside `.ih-root` when the app set that class further down,
 * so it carries the class itself, and the theme of what opened it.
 */
export function Popover({ className, ...props }: OwnProps): React.JSX.Element {
  const above = React.useContext(AboveContext)
  const { ref: noteList, restoreFocus } = useListFocus()
  const field = useSlottedContext(PopoverContext)?.triggerRef
  const opener = props.triggerRef ?? field
  const ref = React.useCallback(
    (list: Element | null) => {
      noteList(list)
      keepTheme(list, opener?.current)
    },
    [noteList, opener],
  )
  return (
    <AriaPopover
      ref={ref}
      restoreFocus={restoreFocus}
      offset={6}
      UNSTABLE_portalContainer={above ?? undefined}
      {...props}
      className={cx('ih-root ih-pop', className)}
    />
  )
}
