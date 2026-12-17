import * as React from 'react'
import { Popover as AriaPopover, type PopoverProps } from 'react-aria-components'

import { cx } from '../lib/cx'

/**
 * What opens above the page. Internal: Menu, Select, Combobox and
 * DateField use it.
 *
 * It is rendered at the end of `<body>`, outside `.ih-root` when the app set that
 * class further down, so it carries the class itself.
 */
export function Popover({
  className,
  ...props
}: Omit<PopoverProps, 'className'> & { className?: string }): React.JSX.Element {
  return <AriaPopover offset={6} {...props} className={cx('ih-root ih-pop', className)} />
}
