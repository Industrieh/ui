import * as React from 'react'

import { cx } from '../lib/cx'
import { revealFocused, useCurrentInView } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { useCurrentSection, useSectionLink } from '../lib/sections'
import { Icon } from './icon'
import { Link } from './link'

export interface TableOfContentsProps {
  /** The parts of the page, in its order. */
  items: {
    /** The `id` of its title, in the page. */
    id: string
    /** The words of the title. */
    title: React.ReactNode
    /** The level of the title, 2 when it is left out. From 3 on, it goes a little to the right. */
    level?: number
  }[]
  /** Its name. By default "On this page", in the language of the app. */
  label?: string
}

/** The parts of a page to read, and the one being read. */
export function TableOfContents({ items, label }: TableOfContentsProps): React.JSX.Element | null {
  const labels = useLabels()
  const linkTo = useSectionLink()
  const [current, follow] = useCurrentSection(items.map((item) => item.id))
  // Only for the narrow one: in a column, the style shows the list whatever this says.
  const [open, setOpen] = React.useState(false)
  const list = React.useRef<HTMLUListElement>(null)
  useCurrentInView(
    list,
    items.findIndex((item) => item.id === current),
  )
  const baseId = React.useId()
  const name = label ?? labels.onThisPage

  if (items.length === 0) return null
  return (
    <nav className="ih-toc" aria-label={name}>
      <div className={cx('ih-toc__box', open && 'ih-toc__box--open')}>
        <p className="ih-toc__title">{name}</p>
        <button
          type="button"
          className="ih-toc__button"
          aria-expanded={open}
          aria-controls={baseId}
          onClick={() => setOpen(!open)}
        >
          {name}
          <span className="ih-toc__mark">
            <Icon name="chevron-down" />
          </span>
        </button>
        <ul ref={list} id={baseId} role="list" className="ih-toc__list" onFocus={revealFocused}>
          {items.map(({ id, title, level = 2 }) => (
            <li key={id}>
              <Link
                {...linkTo(id, () => {
                  follow(id)
                  // The reader has left for the text.
                  setOpen(false)
                })}
                className={cx('ih-toc__item', level > 2 && 'ih-toc__item--part')}
                aria-current={id === current ? 'location' : undefined}
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
