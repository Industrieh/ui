import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { toneIcon, type Tone, useToneLabel } from '../lib/tone'
import { Icon } from './icon'

export interface ListRowProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** The state of the item: colors its icon. */
  tone?: Tone
  /** Replaces the icon of the tone. */
  icon?: IconName
  /**
   * What the icon says, for screen readers: a state, "Online", or a kind, "Release". With a `tone`,
   * a general word by default: "To check". Empty when the row already says it.
   */
  iconLabel?: string
  /** The name of the item. */
  title: React.ReactNode
  /** Makes the title a link. */
  href?: string
  /** After the title: one or two `Tag`. */
  tags?: React.ReactNode
  /** A second line, in gray. */
  detail?: React.ReactNode
  /** On the right: a date, a value, a button. */
  aside?: React.ReactNode
}

/** A row: state, title, tags, detail, then a date or a value on the right. */
export function ListRow({
  tone,
  icon,
  iconLabel,
  title,
  href,
  tags,
  detail,
  aside,
  className,
  ...rest
}: ListRowProps): React.JSX.Element {
  const toneLabel = useToneLabel()
  const mark = icon ?? (tone && toneIcon[tone])
  return (
    <li
      {...rest}
      className={cx('ih-row', !detail && 'ih-row--compact', !mark && 'ih-row--plain', className)}
    >
      {mark && (
        <span className={cx('ih-row__icon', tone && `ih-${tone}`)}>
          <Icon name={mark} label={iconLabel ?? toneLabel(tone)} />
        </span>
      )}
      <div className="ih-row__main">
        <div className="ih-row__title">
          {href ? <a href={href}>{title}</a> : <span>{title}</span>}
          {tags}
        </div>
        {detail && <div className="ih-row__detail">{detail}</div>}
      </div>
      {aside !== undefined && <span className="ih-row__aside">{aside}</span>}
    </li>
  )
}

export interface ListProps {
  /** The `ListRow`. */
  children: React.ReactNode
}

/** Rows of the same kind. Goes in a flush Box. */
export function List({ children }: ListProps): React.JSX.Element {
  // Safari forgets that a list without bullets is a list: the role says it again.
  return (
    <ul role="list" className="ih-list">
      {children}
    </ul>
  )
}
