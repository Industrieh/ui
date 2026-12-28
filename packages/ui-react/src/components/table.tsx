import * as React from 'react'

import { cx } from '../lib/cx'
import { useScrolls } from '../lib/in-view'

export interface TableProps extends React.ComponentProps<'table'> {
  /** What it compares, for screen readers. */
  label: string
}

/** Values to compare, in bare `<thead>` and `<tbody>`. Too wide for its place, it scrolls by itself. */
export function Table({ label, className, ...rest }: TableProps): React.JSX.Element {
  const box = React.useRef<HTMLDivElement>(null)
  const scrolls = useScrolls(box)
  return (
    <div
      ref={box}
      className="ih-table-scroll"
      // The keyboard has to reach a wide one to read its last columns.
      {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': label } : {})}
    >
      <table aria-label={label} {...rest} className={cx('ih-table', className)} />
    </div>
  )
}
