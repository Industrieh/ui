import * as React from 'react'
import { Popover as AriaPopover, type PopoverProps } from 'react-aria-components'

import { AboveContext } from '../lib/above'
import { cx } from '../lib/cx'
import { useListFocus } from '../lib/focus'

interface OwnProps extends Omit<PopoverProps, 'className'> {
  className?: string
}

/**
 * Internal: what opens above the page, for Menu, Select, Combobox and DateField.
 *
 * It is rendered at the end of `<body>`, outside `.ih-root` when the app set that class further down,
 * so it carries the class itself.
 */
export function Popover({ className, ...props }: OwnProps): React.JSX.Element {
  const above = React.useContext(AboveContext)
  return (
    <AriaPopover
      {...useListFocus()}
      offset={6}
      UNSTABLE_portalContainer={above ?? undefined}
      {...props}
      className={cx('ih-root ih-pop', className)}
    />
  )
}
