import * as React from 'react'
import { Popover as AriaPopover, type PopoverProps } from 'react-aria-components'

import { cx } from '../lib/cx'

/**
 * Ce qui s'ouvre au-dessus de la page. Interne : Menu, Select, Combobox et
 * DateField l'utilisent.
 *
 * Il est rendu à la fin de `<body>`, hors de `.ih-root` si l'app l'a posé plus
 * bas : il porte donc la classe lui-même.
 */
export function Popover({
  className,
  ...props
}: Omit<PopoverProps, 'className'> & { className?: string }): React.JSX.Element {
  return <AriaPopover offset={6} {...props} className={cx('ih-root ih-pop', className)} />
}
