import * as React from 'react'

import { cx } from '../lib/cx'
import { useScrolls } from '../lib/in-view'
import { Icon } from './icon'

export interface TableProps extends React.ComponentProps<'table'> {
  /** What it compares, for screen readers. */
  label: string
}

/** What is out of sight, on each side. */
interface Hidden {
  before: boolean
  after: boolean
}

/**
 * Values to compare, in bare `<thead>` and `<tbody>`. Too wide for its place, it scrolls by itself: the
 * names stay, when each row starts with a `<th>`, and an arrow shows that there is more.
 */
export function Table({ label, className, ...rest }: TableProps): React.JSX.Element {
  const box = React.useRef<HTMLDivElement>(null)
  const scrolls = useScrolls(box)
  const [hidden, setHidden] = React.useState<Hidden>({ before: false, after: false })
  const look = () => {
    if (!box.current) return
    const { scrollLeft, scrollWidth, clientWidth } = box.current
    // A page zoomed in stops half a pixel before the end.
    const now = { before: scrollLeft > 1, after: scrollLeft + clientWidth < scrollWidth - 1 }
    setHidden((was) => (was.before === now.before && was.after === now.after ? was : now))
  }
  // After a turn of the phone too, or with another column.
  React.useEffect(look, [scrolls, rest.children])
  return (
    <div className="ih-table-frame">
      <div
        ref={box}
        className={cx(
          'ih-table-scroll',
          scrolls && 'ih-table-scroll--wide',
          hidden.before && 'ih-table-scroll--moved',
        )}
        onScroll={look}
        // The keyboard has to reach a wide one to read its last columns.
        {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': label } : {})}
      >
        <table aria-label={label} {...rest} className={cx('ih-table', className)} />
      </div>
      {scrolls && (
        <span className={cx('ih-table-more', hidden.after && 'ih-table-more--on')}>
          <Icon name="chevron-right" />
        </span>
      )}
    </div>
  )
}
